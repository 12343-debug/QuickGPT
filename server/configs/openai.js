import { OpenAI } from "openai";

const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
const openaiKey = (process.env.OPENAI_API_KEY || "").trim();
const useGemini = Boolean(geminiKey);

if (!geminiKey && !openaiKey) {
    console.warn("Warning: No GEMINI_API_KEY or OPENAI_API_KEY set. AI chat will fail until you add one in server/.env");
}

const openai = new OpenAI({
    apiKey: useGemini ? geminiKey : (openaiKey || "missing-api-key"),
    ...(useGemini
        ? { baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/" }
        : {}),
});

// Reliable default; env can override (avoid gemini-flash-latest — it can hang)
export const AI_MODEL = process.env.AI_MODEL || (useGemini ? "gemini-flash-lite-latest" : "gpt-4o-mini");

export default openai;
