import express from "express";
import type { Request, Response } from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocketServer, WebSocket } from "ws";
import { GoogleGenAI, Modality } from "@google/genai";
import type { LiveServerMessage } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function fetchWithRetry(
  url: string,
  options: RequestInit = {},
  maxRetries = 3,
  baseDelayMs = 600
): Promise<globalThis.Response> {
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const response = await fetch(url, options);
    if (response.ok) {
      return response;
    }
    if (
      (response.status === 429 || response.status >= 500) &&
      attempt < maxRetries
    ) {
      const retryAfter = Number(response.headers.get("Retry-After"));
      const delay =
        !Number.isNaN(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : baseDelayMs * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delay));
      continue;
    }
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `HTTP ${response.status} (${response.statusText}) from ${url}: ${errorBody.slice(0, 300)}`
    );
  }
  throw new Error(`Exhausted retries for ${url}`);
}

function getGenAIClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "API_KEY_MISSING: GEMINI_API_KEY is not set. Please select or add an existing API key in the Settings > Secrets panel."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes("API_KEY_MISSING")) {
    return {
      status: 503,
      message: "Gemini is not configured. Set GEMINI_API_KEY on the server.",
    };
  }
  if (raw.includes("API_KEY_INVALID")) {
    return {
      status: 401,
      message: "Gemini rejected the API key. Check GEMINI_API_KEY.",
    };
  }
  if (raw.includes("PERMISSION_DENIED") || /\b403\b/.test(raw)) {
    return {
      status: 403,
      message: "The Gemini API key does not have permission for this request.",
    };
  }
  if (raw.includes("RESOURCE_EXHAUSTED") || /\b429\b/.test(raw)) {
    return {
      status: 429,
      message: "Gemini quota exceeded. Check your project's quota and billing.",
    };
  }
  if (raw.includes("INVALID_ARGUMENT") || /\b400\b/.test(raw)) {
    return {
      status: 400,
      message:
        "Gemini rejected the request. Check the selected model and request parameters.",
    };
  }
  return {
    status: 502,
    message: "Gemini could not complete the request. Try again later.",
  };
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);

  app.use(express.json({ limit: "25mb" }));

  // Health & API readiness check
  app.get("/api/health", (_req: Request, res: Response) => {
    res.json({
      status: "ok",
      apiKeyConfigured: Boolean(process.env.GEMINI_API_KEY),
      ncbiKeyConfigured: Boolean(process.env.NCBI_API_KEY),
    });
  });

  // 1. Multi-Turn Gemini Chatbot (gemini-4-argon, gemini-3.8-flash, gemini-3.1-flash-lite)
  app.post("/api/gemini/chat", async (req: Request, res: Response) => {
    try {
      const {
        model = "gemini-3.8-flash",
        message,
        history = [],
        systemInstruction,
      } = req.body;

      if (!message || typeof message !== "string") {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const allowedModels = [
        "gemini-4-argon",
        "gemini-3.8-flash",
        "gemini-3.1-flash-lite",
      ];
      const selectedModel = allowedModels.includes(model)
        ? model
        : "gemini-3.8-flash";

      const ai = getGenAIClient();
      const defaultInstruction =
        systemInstruction ||
        "You are the Solis Trust Fund (Soltrfd) Fiduciary Counsel & Bioscience IP Strategist. You assist trustees, auditors, and researchers with Article I-III intellectual property governance, prior authorization compliance for xandrsolis.com, structural biology / molecular IP valuation, and fiduciary risk analysis. Provide accurate, structured, authoritative responses.";

      const formattedHistory = Array.isArray(history)
        ? history
            .filter(
              (item: { role?: string; text?: string }) =>
                item &&
                (item.role === "user" || item.role === "model") &&
                typeof item.text === "string" &&
                item.text.trim().length > 0
            )
            .map((item: { role: string; text: string }) => ({
              role: item.role,
              parts: [{ text: item.text }],
            }))
        : [];

      const chat = ai.chats.create({
        model: selectedModel,
        history: formattedHistory,
        config: {
          systemInstruction: defaultInstruction,
        },
      });

      const response = await chat.sendMessage({
        message,
      });

      res.json({
        text: response.text || "",
        model: selectedModel,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 2. Google Search Grounding (gemini-3.8-flash + googleSearch)
  app.post("/api/gemini/search", async (req: Request, res: Response) => {
    try {
      const { query } = req.body;
      if (!query || typeof query !== "string") {
        res.status(400).json({ error: "Search query is required." });
        return;
      }

      const ai = getGenAIClient();
      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: query,
        config: {
          systemInstruction:
            "You are a Fiduciary & Bioscience Intelligence Analyst for Solis Trust Fund. Use Google Search to provide accurate, up-to-date facts, regulatory developments, patent landscapes, and scientific literature insights.",
          tools: [{ googleSearch: {} }],
        },
      });

      const chunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const sources: Array<{ uri: string; title: string }> = [];
      for (const chunk of chunks) {
        if (chunk.web?.uri) {
          sources.push({
            uri: chunk.web.uri,
            title: chunk.web.title || chunk.web.uri,
          });
        }
      }

      res.json({
        text: response.text || "",
        sources,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 3. Google Maps Grounding (gemini-3.8-flash + googleMaps)
  app.post("/api/gemini/maps", async (req: Request, res: Response) => {
    try {
      const { query, latitude, longitude } = req.body;
      if (!query || typeof query !== "string") {
        res.status(400).json({ error: "Maps query is required." });
        return;
      }

      const ai = getGenAIClient();
      const hasCoords =
        typeof latitude === "number" &&
        typeof longitude === "number" &&
        !Number.isNaN(latitude) &&
        !Number.isNaN(longitude);

      const response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: query,
        config: {
          tools: [{ googleMaps: {} }],
          ...(hasCoords
            ? {
                toolConfig: {
                  retrievalConfig: {
                    latLng: {
                      latitude,
                      longitude,
                    },
                  },
                },
              }
            : {}),
        },
      });

      const chunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const places: Array<{
        uri: string;
        title: string;
        reviewSnippets: string[];
      }> = [];

      for (const chunk of chunks) {
        const mapsData = (chunk as any).maps;
        if (mapsData?.uri) {
          const snippets: string[] = [];
          const rawSnippets =
            mapsData.placeAnswerSources?.reviewSnippets || [];
          for (const s of rawSnippets) {
            if (typeof s === "string") {
              snippets.push(s);
            } else if (s?.reviewText || s?.text || s?.snippet) {
              snippets.push(s.reviewText || s.text || s.snippet);
            }
          }
          places.push({
            uri: mapsData.uri,
            title: mapsData.title || "View on Google Maps",
            reviewSnippets: snippets,
          });
        }
      }

      res.json({
        text: response.text || "",
        places,
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 4. Audio Transcription (gemini-3.5-transcribe)
  app.post("/api/gemini/transcribe", async (req: Request, res: Response) => {
    try {
      const { audioBase64, mimeType = "audio/webm", prompt } = req.body;
      if (!audioBase64 || typeof audioBase64 !== "string") {
        res.status(400).json({ error: "audioBase64 is required." });
        return;
      }

      const ai = getGenAIClient();
      const audioPart = {
        inlineData: {
          mimeType,
          data: audioBase64,
        },
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-transcribe",
        contents: {
          parts: [
            audioPart,
            {
              text:
                prompt ||
                "Transcribe this audio accurately. Preserve any technical, legal, fiduciary, or scientific terminology.",
            },
          ],
        },
      });

      res.json({
        text: response.text || "",
      });
    } catch (err) {
      const formatted = formatGeminiError(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  // 5. Bioscience Endpoints (AlphaFold DB, UniProtKB, RCSB PDB, ClinVar)
  app.get(
    "/api/science/alphafold/:accession",
    async (req: Request, res: Response) => {
      try {
        const accession = String(req.params.accession || "")
          .trim()
          .toUpperCase();
        const upstream = await fetchWithRetry(
          `https://alphafold.ebi.ac.uk/api/prediction/${encodeURIComponent(accession)}`
        );
        const data = await upstream.json();
        res.json(data);
      } catch (err) {
        res.status(502).json({
          error:
            err instanceof Error
              ? err.message
              : "Failed to query AlphaFold DB",
        });
      }
    }
  );

  app.get(
    "/api/science/uniprot/:accession",
    async (req: Request, res: Response) => {
      try {
        const accession = String(req.params.accession || "")
          .trim()
          .toUpperCase();
        const upstream = await fetchWithRetry(
          `https://rest.uniprot.org/uniprotkb/${encodeURIComponent(accession)}.json`
        );
        const data = await upstream.json();
        res.json(data);
      } catch (err) {
        res.status(502).json({
          error:
            err instanceof Error ? err.message : "Failed to query UniProtKB",
        });
      }
    }
  );

  app.get("/api/science/pdb/:pdbId", async (req: Request, res: Response) => {
    try {
      const pdbId = String(req.params.pdbId || "")
        .trim()
        .toLowerCase();
      const upstream = await fetchWithRetry(
        `https://data.rcsb.org/rest/v1/core/entry/${encodeURIComponent(pdbId)}`
      );
      const data = await upstream.json();
      res.json(data);
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : "Failed to query RCSB PDB",
      });
    }
  });

  app.get("/api/science/clinvar", async (req: Request, res: Response) => {
    try {
      const gene = String(req.query.gene || "TP53").trim();
      const ncbiKeyParam = process.env.NCBI_API_KEY
        ? `&api_key=${encodeURIComponent(process.env.NCBI_API_KEY)}`
        : "";
      const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=clinvar&term=${encodeURIComponent(
        `${gene}[gene] AND "clinsig pathogenic"[Properties]`
      )}&retmode=json&retmax=6${ncbiKeyParam}`;

      const searchRes = await fetchWithRetry(searchUrl);
      const searchData = (await searchRes.json()) as any;
      const idList: string[] = searchData?.esearchresult?.idlist || [];

      if (idList.length === 0) {
        res.json({ variants: [] });
        return;
      }

      const summaryUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=clinvar&id=${idList.join(
        ","
      )}&retmode=json${ncbiKeyParam}`;
      const summaryRes = await fetchWithRetry(summaryUrl);
      const summaryData = (await summaryRes.json()) as any;
      const resultObj = summaryData?.result || {};

      const variants = idList
        .map((id) => {
          const item = resultObj[id];
          if (!item) return null;
          return {
            uid: id,
            title: item.title || `ClinVar ${id}`,
            clinicalSignificance:
              item.germline_classification?.description ||
              item.clinical_significance?.description ||
              "Pathogenic / Likely pathogenic",
            reviewStatus:
              item.germline_classification?.review_status ||
              item.clinical_significance?.review_status ||
              "criteria provided",
            traitNames: (
              item.germline_classification?.trait_set ||
              item.trait_set ||
              []
            )
              .map((t: any) => t.trait_name)
              .filter(Boolean),
            accession: item.accession || `VCV${id.padStart(9, "0")}`,
          };
        })
        .filter(Boolean);

      res.json({ variants });
    } catch (err) {
      res.status(502).json({
        error:
          err instanceof Error ? err.message : "Failed to query NCBI ClinVar",
      });
    }
  });

  // 6. Live API WebSocket Bridge (/live -> gemini-3.8-live)
  const wss = new WebSocketServer({ noServer: true });

  server.on("upgrade", (request, socket, head) => {
    const pathname = new URL(
      request.url || "/",
      `http://${request.headers.host || "localhost"}`
    ).pathname;

    if (pathname === "/live") {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit("connection", ws, request);
      });
    }
  });

  wss.on("connection", async (clientWs: WebSocket) => {
    let sessionPromise: Promise<any> | null = null;

    try {
      const ai = getGenAIClient();
      sessionPromise = ai.live.connect({
        model: "gemini-3.8-live",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: "Zephyr" },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction:
            "You are the Live Voice Fiduciary & Bioscience Advisor for Solis Trust Fund (Soltrfd). Speak concisely, clearly, and authoritatively about trust assets, Article I-III IP protections on xandrsolis.com, and biomolecular structure portfolios.",
        },
        callbacks: {
          onopen: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: "connected" }));
            }
          },
          onmessage: (message: LiveServerMessage) => {
            if (clientWs.readyState !== WebSocket.OPEN) return;

            const parts = message.serverContent?.modelTurn?.parts || [];
            for (const part of parts) {
              const audioData = part.inlineData?.data;
              if (audioData) {
                clientWs.send(JSON.stringify({ audio: audioData }));
              }
              if (part.text) {
                clientWs.send(JSON.stringify({ modelText: part.text }));
              }
            }

            const outTranscript = (message.serverContent as any)
              ?.outputTranscription?.text;
            if (outTranscript) {
              clientWs.send(
                JSON.stringify({ outputTranscript: outTranscript })
              );
            }

            const inTranscript = (message.serverContent as any)
              ?.inputTranscription?.text;
            if (inTranscript) {
              clientWs.send(JSON.stringify({ inputTranscript: inTranscript }));
            }

            if (message.serverContent?.interrupted) {
              clientWs.send(JSON.stringify({ interrupted: true }));
            }
          },
          onerror: (err: unknown) => {
            if (clientWs.readyState === WebSocket.OPEN) {
              const formatted = formatGeminiError(err);
              clientWs.send(JSON.stringify({ error: formatted.message }));
            }
          },
          onclose: () => {
            if (clientWs.readyState === WebSocket.OPEN) {
              clientWs.send(JSON.stringify({ status: "closed" }));
            }
          },
        },
      });

      await sessionPromise;
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify({ error: formatted.message }));
        clientWs.close();
      }
      return;
    }

    clientWs.on("message", (rawMessage) => {
      if (!sessionPromise) return;
      try {
        const parsed = JSON.parse(rawMessage.toString());
        sessionPromise
          .then((session) => {
            if (parsed.audio) {
              session.sendRealtimeInput({
                audio: {
                  data: parsed.audio,
                  mimeType: "audio/pcm;rate=16000",
                },
              });
            } else if (parsed.text) {
              session.sendRealtimeInput({
                text: parsed.text,
              });
            }
          })
          .catch(() => {});
      } catch {
        // Ignore malformed JSON frames
      }
    });

    clientWs.on("close", () => {
      if (sessionPromise) {
        sessionPromise
          .then((session) => {
            try {
              session.close();
            } catch {
              // ignore
            }
          })
          .catch(() => {});
      }
    });
  });

  // Mount Vite in dev or serve static dist in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("/{*splat}", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Solis Trust Fund server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
