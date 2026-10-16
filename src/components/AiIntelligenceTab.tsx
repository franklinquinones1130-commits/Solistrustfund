import React, { useState, useRef, useEffect } from "react";
import {
  MessageSquare,
  Mic,
  MicOff,
  Radio,
  Search,
  MapPin,
  Send,
  Sparkles,
  ExternalLink,
  Volume2,
  AlertCircle,
  Trash2,
  Navigation,
  FileAudio,
} from "lucide-react";

type ChatModel =
  | "gemini-4-argon"
  | "gemini-3.8-flash"
  | "gemini-3.1-flash-lite";

interface ChatMessage {
  role: "user" | "model";
  text: string;
  modelUsed?: string;
  timestamp: string;
}

const ROLE_PERSONAS = [
  {
    id: "fiduciary",
    label: "Fiduciary & IP Counsel",
    instruction:
      "You are the Lead Fiduciary & Intellectual Property Counsel for Solis Trust Fund (Soltrfd) and xandrsolis.com. You advise on Articles I, II, and III of the Declaration of Intellectual Property Ownership, Prior Written Authorization compliance, and digital asset protection.",
  },
  {
    id: "bioscience",
    label: "Bioscience Patent Strategist",
    instruction:
      "You are the Principal Bioscience & Macromolecular IP Strategist for Solis Trust Fund. You analyze AlphaFold 3D protein predictions, UniProt functional domains, RCSB PDB crystal structures, and therapeutic target tractability.",
  },
  {
    id: "secops",
    label: "Article III Security Auditor",
    instruction:
      "You are the Chief Zero-Trust Infrastructure Auditor for Solis Trust Fund. You specialize in AWS Secrets Manager hardening, KMS key rotation, DNSSEC for xandrsolis.com, and rapid revocation of unauthorized access.",
  },
];

function float32ToPcm16Base64(float32Array: Float32Array): string {
  const pcm16 = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  const bytes = new Uint8Array(pcm16.buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64Pcm16ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const pcm16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(pcm16.length);
  for (let i = 0; i < pcm16.length; i++) {
    float32[i] = pcm16[i] / 32768.0;
  }
  return float32;
}

export const AiIntelligenceTab: React.FC = () => {
  const [subTab, setSubTab] = useState<"chat" | "live" | "search" | "maps">(
    "chat"
  );

  // 1. Multi-Turn Chatbot State
  const [selectedModel, setSelectedModel] =
    useState<ChatModel>("gemini-3.8-flash");
  const [selectedPersona, setSelectedPersona] = useState(ROLE_PERSONAS[0]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      role: "model",
      text: "Welcome to the Solis Trust Fund (Soltrfd) Fiduciary & Bioscience Intelligence Console. Select `gemini-4-argon` for deep patent/legal reasoning, `gemini-3.8-flash` for general trust tasks, or `gemini-3.1-flash-lite` for rapid triage. How may I assist you today?",
      modelUsed: "gemini-3.8-flash",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // 2. Audio Transcription (gemini-3.5-transcribe) State
  const [isRecordingTranscribe, setIsRecordingTranscribe] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [lastTranscription, setLastTranscription] = useState<string>("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // 3. Live API Voice Session (gemini-3.8-live) State & Refs
  const [liveConnected, setLiveConnected] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveTranscripts, setLiveTranscripts] = useState<
    Array<{ speaker: "User" | "Gemini Live"; text: string }>
  >([]);
  const liveWsRef = useRef<WebSocket | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // 4. Search Grounding State (gemini-3.8-flash + googleSearch)
  const [searchQuery, setSearchQuery] = useState(
    "Latest USPTO & WIPO policy updates on AI-assisted protein structure patents and AlphaFold 3"
  );
  const [searchResult, setSearchResult] = useState<string>("");
  const [searchSources, setSearchSources] = useState<
    Array<{ uri: string; title: string }>
  >([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // 5. Maps Grounding State (gemini-3.8-flash + googleMaps)
  const [mapsQuery, setMapsQuery] = useState(
    "Major biotechnology research institutes, patent law headquarters, and corporate trust banks in Cambridge MA and Boston"
  );
  const [userCoords, setUserCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [mapsResult, setMapsResult] = useState<string>("");
  const [mapsPlaces, setMapsPlaces] = useState<
    Array<{ uri: string; title: string; reviewSnippets: string[] }>
  >([]);
  const [mapsLoading, setMapsLoading] = useState(false);
  const [mapsError, setMapsError] = useState<string | null>(null);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatHistory, chatLoading]);

  useEffect(() => {
    return () => {
      stopLiveVoiceSession();
    };
  }, []);

  // Send Multi-Turn Chat Message
  const handleSendChat = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      role: "user",
      text: trimmed,
      timestamp: new Date().toLocaleTimeString(),
    };

    const previousHistory = [...chatHistory];
    setChatHistory((prev) => [...prev, userMsg]);
    setChatInput("");
    setChatLoading(true);
    setChatError(null);

    try {
      const res = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel,
          message: trimmed,
          history: previousHistory.map((m) => ({
            role: m.role,
            text: m.text,
          })),
          systemInstruction: selectedPersona.instruction,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate chat response.");
      }

      setChatHistory((prev) => [
        ...prev,
        {
          role: "model",
          text: data.text || "(No text returned)",
          modelUsed: data.model || selectedModel,
          timestamp: new Date().toLocaleTimeString(),
        },
      ]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Error communicating with Gemini"
      );
    } finally {
      setChatLoading(false);
    }
  };

  // Start / Stop Microphone Recording for gemini-3.5-transcribe
  const toggleTranscribeRecording = async () => {
    if (isRecordingTranscribe) {
      mediaRecorderRef.current?.stop();
      setIsRecordingTranscribe(false);
      return;
    }

    setChatError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          recordedChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const audioBlob = new Blob(recordedChunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });

        setTranscribing(true);
        try {
          const reader = new FileReader();
          const base64Promise = new Promise<string>((resolve, reject) => {
            reader.onloadend = () => {
              const resStr = String(reader.result || "");
              const base64 = resStr.split(",")[1] || "";
              resolve(base64);
            };
            reader.onerror = reject;
          });
          reader.readAsDataURL(audioBlob);
          const audioBase64 = await base64Promise;

          const res = await fetch("/api/gemini/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              audioBase64,
              mimeType: audioBlob.type || "audio/webm",
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || "Transcription failed");
          }
          if (data.text) {
            setLastTranscription(data.text);
            setChatInput((prev) =>
              prev ? `${prev} ${data.text.trim()}` : data.text.trim()
            );
          }
        } catch (err) {
          setChatError(
            err instanceof Error ? err.message : "Audio transcription failed"
          );
        } finally {
          setTranscribing(false);
        }
      };

      recorder.start();
      setIsRecordingTranscribe(true);
    } catch (err) {
      setChatError(
        err instanceof Error
          ? `Microphone permission required: ${err.message}`
          : "Unable to access microphone."
      );
    }
  };

  // Start / Stop Live API Real-Time Voice Session (gemini-3.8-live)
  const startLiveVoiceSession = async () => {
    setLiveError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputAudioCtxRef.current = inputCtx;
      outputAudioCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${protocol}//${window.location.host}/live`);
      liveWsRef.current = ws;

      ws.onopen = () => {
        setLiveConnected(true);
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        source.connect(processor);
        processor.connect(inputCtx.destination);

        processor.onaudioprocess = (e) => {
          if ( liveWsRef.current?.readyState === WebSocket.OPEN) {
            const base64Audio = float32ToPcm16Base64(
              e.inputBuffer.getChannelData(0)
            );
            liveWsRef.current.send(JSON.stringify({ audio: base64Audio }));
          }
        };
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data);
          if (msg.error) {
            setLiveError(msg.error);
            return;
          }
          if (msg.interrupted) {
            activeSourcesRef.current.forEach((src) => {
              try {
                src.stop();
              } catch {
                // ignore
              }
            });
            activeSourcesRef.current = [];
            if (outputAudioCtxRef.current) {
              nextStartTimeRef.current = outputAudioCtxRef.current.currentTime;
            }
          }
          if (msg.audio && outputAudioCtxRef.current) {
            const outCtx = outputAudioCtxRef.current;
            const float32Samples = base64Pcm16ToFloat32(msg.audio);
            const audioBuffer = outCtx.createBuffer(
              1,
              float32Samples.length,
              24000
            );
            audioBuffer.getChannelData(0).set(float32Samples);

            const sourceNode = outCtx.createBufferSource();
            sourceNode.buffer = audioBuffer;
            sourceNode.connect(outCtx.destination);

            const startAt = Math.max(
              outCtx.currentTime,
              nextStartTimeRef.current
            );
            sourceNode.start(startAt);
            nextStartTimeRef.current = startAt + audioBuffer.duration;
            activeSourcesRef.current.push(sourceNode);
          }
          if (msg.inputTranscript) {
            setLiveTranscripts((prev) => [
              ...prev,
              { speaker: "User", text: msg.inputTranscript },
            ]);
          }
          if (msg.outputTranscript) {
            setLiveTranscripts((prev) => [
              ...prev,
              { speaker: "Gemini Live", text: msg.outputTranscript },
            ]);
          }
        } catch {
          // ignore parse error
        }
      };

      ws.onclose = () => {
        setLiveConnected(false);
      };
    } catch (err) {
      setLiveError(
        err instanceof Error
          ? err.message
          : "Failed to start Live voice session"
      );
      stopLiveVoiceSession();
    }
  };

  const stopLiveVoiceSession = () => {
    if (liveWsRef.current) {
      try {
        liveWsRef.current.close();
      } catch {
        // ignore
      }
      liveWsRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    activeSourcesRef.current = [];
    setLiveConnected(false);
  };

  // Run Google Search Grounding
  const handleRunSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || searchLoading) return;
    setSearchLoading(true);
    setSearchError(null);

    try {
      const res = await fetch("/api/gemini/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: searchQuery }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Search grounding failed");
      }
      setSearchResult(data.text || "");
      setSearchSources(data.sources || []);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : "Search error");
    } finally {
      setSearchLoading(false);
    }
  };

  // Detect Browser Geolocation for Maps Grounding
  const handleDetectLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        // Fallback to Boston/Cambridge biotech hub coordinates if user denies geolocation
        setUserCoords({ latitude: 42.3656, longitude: -71.084 });
      }
    );
  };

  // Run Google Maps Grounding
  const handleRunMaps = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mapsQuery.trim() || mapsLoading) return;
    setMapsLoading(true);
    setMapsError(null);

    try {
      const res = await fetch("/api/gemini/maps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: mapsQuery,
          latitude: userCoords?.latitude,
          longitude: userCoords?.longitude,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Maps grounding failed");
      }
      setMapsResult(data.text || "");
      setMapsPlaces(data.places || []);
    } catch (err) {
      setMapsError(err instanceof Error ? err.message : "Maps error");
    } finally {
      setMapsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Sub-Navigation Banner */}
      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-mono-code mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Server-Side Gemini Intelligence Suite</span>
            </div>
            <h1 className="text-2xl font-serif-trust font-bold text-slate-100">
              Fiduciary Counsel, Live Voice & Grounded Discovery
            </h1>
            <p className="text-xs text-slate-400">
              Powered by server-side Gemini models (`gemini-4-argon`, `gemini-3.8-flash`, `gemini-3.1-flash-lite`, `gemini-3.8-live`, and `gemini-3.5-transcribe`).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                {
                  id: "chat",
                  label: "Multi-Model Chat & Transcribe",
                  icon: MessageSquare,
                },
                {
                  id: "live",
                  label: "Live Voice (gemini-3.8-live)",
                  icon: Radio,
                },
                {
                  id: "search",
                  label: "Google Search Grounding",
                  icon: Search,
                },
                {
                  id: "maps",
                  label: "Google Maps Grounding",
                  icon: MapPin,
                },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = subTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setSubTab(item.id)}
                  className={`inline-flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition border ${
                    active
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                      : "bg-slate-950 text-slate-400 hover:text-slate-200 border-slate-800"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 1. MULTI-TURN CHAT + AUDIO TRANSCRIPTION */}
      {subTab === "chat" && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
          {/* Model & Persona Selectors */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1.5">
              <span className="text-[10px] font-mono-code uppercase text-slate-400 block">
                Select Gemini Model Tier
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    {
                      id: "gemini-4-argon",
                      label: "gemini-4-argon (Complex STEM & Legal)",
                    },
                    {
                      id: "gemini-3.8-flash",
                      label: "gemini-3.8-flash (Balanced General)",
                    },
                    {
                      id: "gemini-3.1-flash-lite",
                      label: "gemini-3.1-flash-lite (Ultra-Fast)",
                    },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedModel(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono-code transition border ${
                      selectedModel === m.id
                        ? "bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-mono-code uppercase text-slate-400 block">
                System Role Persona
              </span>
              <div className="flex flex-wrap gap-2">
                {ROLE_PERSONAS.map((persona) => (
                  <button
                    key={persona.id}
                    onClick={() => setSelectedPersona(persona)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition border ${
                      selectedPersona.id === persona.id
                        ? "bg-blue-500/20 text-blue-300 border-blue-500/40 font-semibold"
                        : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {persona.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scrollable Conversation Thread */}
          <div
            ref={chatScrollRef}
            className="h-96 overflow-y-auto rounded-xl bg-slate-950/90 border border-slate-800 p-4 space-y-4"
          >
            {chatHistory.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div className="flex items-center space-x-2 text-[10px] font-mono-code text-slate-500 mb-1">
                  <span>
                    {msg.role === "user" ? "Trustee / User" : selectedPersona.label}
                  </span>
                  {msg.modelUsed && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-amber-400 border border-slate-800">
                      {msg.modelUsed}
                    </span>
                  )}
                  <span>{msg.timestamp}</span>
                </div>
                <div
                  className={`max-w-2xl rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-amber-500/20 text-amber-100 border border-amber-500/30"
                      : "bg-slate-900 text-slate-200 border border-slate-800"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="text-xs font-mono-code text-amber-400">
                Generating response with {selectedModel}...
              </div>
            )}
          </div>

          {lastTranscription && (
            <div className="p-3 rounded-xl bg-blue-950/30 border border-blue-500/30 text-xs flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileAudio className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="text-slate-300">
                  <strong className="text-blue-300 font-mono-code">
                    [gemini-3.5-transcribe]:
                  </strong>{" "}
                  {lastTranscription}
                </span>
              </div>
            </div>
          )}

          {chatError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Input Bar + Mic Transcription Button */}
          <form onSubmit={handleSendChat} className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTranscribeRecording}
              disabled={transcribing}
              title="Record audio and transcribe with gemini-3.5-transcribe"
              className={`px-3.5 py-2.5 rounded-xl text-xs font-mono-code font-semibold inline-flex items-center space-x-1.5 border transition shrink-0 ${
                isRecordingTranscribe
                  ? "bg-red-500/20 text-red-300 border-red-500/40"
                  : "bg-slate-800 text-slate-200 hover:bg-slate-700 border-slate-700"
              }`}
            >
              {isRecordingTranscribe ? (
                <>
                  <MicOff className="w-4 h-4 text-red-400" />
                  <span>Stop & Transcribe</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4 text-amber-400" />
                  <span>
                    {transcribing ? "Transcribing..." : "Transcribe Mic"}
                  </span>
                </>
              )}
            </button>

            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Ask ${selectedPersona.label} (${selectedModel})...`}
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            />

            <button
              type="submit"
              disabled={chatLoading || !chatInput.trim()}
              className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-slate-950 font-semibold text-xs inline-flex items-center space-x-1.5 transition shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setChatHistory([
                  {
                    role: "model",
                    text: "Conversation history cleared. Ready for new fiduciary or bioscience queries.",
                    modelUsed: selectedModel,
                    timestamp: new Date().toLocaleTimeString(),
                  },
                ])
              }
              title="Clear Chat History"
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white border border-slate-700 transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* 2. REAL-TIME VOICE CONVERSATION (gemini-3.8-live) */}
      {subTab === "live" && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="space-y-1">
              <h2 className="text-lg font-serif-trust font-bold text-slate-100 flex items-center space-x-2">
                <Volume2 className="w-5 h-5 text-amber-400" />
                <span>Real-Time Bidirectional Voice Session (`gemini-3.8-live`)</span>
              </h2>
              <p className="text-xs text-slate-400">
                Low-latency 16kHz PCM microphone streaming to Gemini Live API with gapless 24kHz audio playback.
              </p>
            </div>

            <div>
              {liveConnected ? (
                <button
                  onClick={stopLiveVoiceSession}
                  className="px-5 py-2.5 rounded-xl bg-red-500 hover:bg-red-400 text-slate-950 font-semibold text-xs inline-flex items-center space-x-2 transition"
                >
                  <MicOff className="w-4 h-4" />
                  <span>Disconnect Live Voice</span>
                </button>
              ) : (
                <button
                  onClick={startLiveVoiceSession}
                  className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center space-x-2 transition"
                >
                  <Mic className="w-4 h-4" />
                  <span>Start Live Voice Conversation</span>
                </button>
              )}
            </div>
          </div>

          <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
            <div className="space-y-1">
              <div className="text-xs font-mono-code font-semibold text-slate-200">
                Session Status:{" "}
                <span
                  className={
                    liveConnected ? "text-emerald-400" : "text-slate-500"
                  }
                >
                  {liveConnected
                    ? "CONNECTED (STREAMING 16kHz PCM <-> 24kHz AUDIO)"
                    : "STANDBY"}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Voice Persona: Zephyr • Fiduciary & Biomolecular Advisor
              </div>
            </div>
          </div>

          {liveError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{liveError}</span>
            </div>
          )}

          <div className="space-y-2">
            <span className="text-[10px] font-mono-code uppercase text-slate-500 block">
              Live Session Transcripts
            </span>
            <div className="h-56 overflow-y-auto rounded-xl bg-slate-950/80 border border-slate-800 p-4 space-y-2 text-xs">
              {liveTranscripts.length === 0 ? (
                <div className="text-slate-500">
                  Click "Start Live Voice Conversation" and speak into your microphone to converse in real time.
                </div>
              ) : (
                liveTranscripts.map((t, i) => (
                  <div key={i} className="text-slate-300">
                    <strong
                      className={
                        t.speaker === "User"
                          ? "text-amber-400 font-mono-code"
                          : "text-blue-400 font-mono-code"
                      }
                    >
                      {t.speaker}:
                    </strong>{" "}
                    {t.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. GOOGLE SEARCH GROUNDING (gemini-3.8-flash + googleSearch) */}
      {subTab === "search" && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-serif-trust font-bold text-slate-100">
              Google Search Grounded Intelligence (`gemini-3.8-flash`)
            </h2>
            <p className="text-xs text-slate-400">
              Query live web information, patent filings, regulatory notices, and scientific literature with verified source URLs.
            </p>
          </div>

          <form onSubmit={handleRunSearch} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search live patent, legal, or scientific developments..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={searchLoading}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center space-x-1.5 transition"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{searchLoading ? "Searching..." : "Search Grounded"}</span>
            </button>
          </form>

          {searchError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {searchError}
            </div>
          )}

          {searchResult && (
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                {searchResult}
              </div>

              {searchSources.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono-code uppercase text-amber-400 font-semibold">
                    Verified Web Citations (groundingChunks)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {searchSources.map((src, i) => (
                      <a
                        key={i}
                        href={src.uri}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-blue-300 flex items-center justify-between gap-2 transition"
                      >
                        <span className="truncate font-medium">{src.title}</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. GOOGLE MAPS GROUNDING (gemini-3.8-flash + googleMaps) */}
      {subTab === "maps" && (
        <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-lg font-serif-trust font-bold text-slate-100">
                Google Maps Grounded Locator (`gemini-3.8-flash`)
              </h2>
              <p className="text-xs text-slate-400">
                Locate biotechnology research centers, institutional fiduciaries, and patent jurisdictions with verified Google Maps links.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDetectLocation}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-amber-300 font-mono-code inline-flex items-center space-x-1.5 self-start"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>
                {userCoords
                  ? `Coords: ${userCoords.latitude.toFixed(2)}, ${userCoords.longitude.toFixed(2)}`
                  : "Use My Location"}
              </span>
            </button>
          </div>

          <form onSubmit={handleRunMaps} className="flex gap-2">
            <input
              type="text"
              value={mapsQuery}
              onChange={(e) => setMapsQuery(e.target.value)}
              placeholder="Find institutional biotech labs, patent offices, or fiduciary hubs..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
            />
            <button
              type="submit"
              disabled={mapsLoading}
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs inline-flex items-center space-x-1.5 transition"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>{mapsLoading ? "Locating..." : "Query Maps"}</span>
            </button>
          </form>

          {mapsError && (
            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {mapsError}
            </div>
          )}

          {mapsResult && (
            <div className="space-y-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 whitespace-pre-wrap leading-relaxed">
                {mapsResult}
              </div>

              {mapsPlaces.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-mono-code uppercase text-emerald-400 font-semibold">
                    Verified Google Maps Places (groundingChunks.maps)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {mapsPlaces.map((pl, i) => (
                      <div
                        key={i}
                        className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-xs"
                      >
                        <a
                          href={pl.uri}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-amber-300 hover:underline inline-flex items-center space-x-1.5"
                        >
                          <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          <span>{pl.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                        {pl.reviewSnippets.length > 0 && (
                          <div className="space-y-1 text-[11px] text-slate-400 border-t border-slate-800/80 pt-1.5">
                            {pl.reviewSnippets.slice(0, 2).map((snip, sIdx) => (
                              <p key={sIdx} className="italic">
                                "{snip}"
                              </p>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
