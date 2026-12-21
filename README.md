# Solistrustfund
Soltrfd

## Gemini API setup

1. Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`. The key is used by the Express server; do not rename it to a `VITE_` variable or expose it in browser code.
3. Run `bun install` and `bun run dev`. The development script loads `.env` before starting the server.
4. Open `http://localhost:3000/api/health` and confirm `apiKeyConfigured` is `true`.

The AI console includes chat, Google Search and Maps grounding, audio transcription, and Live API voice sessions. These features require Gemini models with the relevant capability enabled for your Google AI project. The scaffold's model IDs are set in `server.ts` and `src/components/AiIntelligenceTab.tsx`; confirm current model availability and feature support in Google AI Studio before production use.
