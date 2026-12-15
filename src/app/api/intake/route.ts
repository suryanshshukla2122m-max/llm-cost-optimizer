import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { MODELS } from "@/data/models";
import { intakeResponseSchema } from "@/lib/intake/schema";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { apiVersion: "v1beta" },
});

const ipHits = new Map<string, { count: number; resetAt: number }>();
let dailyRequests = 0;
let dayStart = Date.now();
const MAX_DAILY_REQUESTS = 2000;

export async function POST(req: Request) {
  try {
    if (Date.now() - dayStart > 86_400_000) {
      dailyRequests = 0;
      dayStart = Date.now();
    }
    if (dailyRequests >= MAX_DAILY_REQUESTS) {
      return NextResponse.json(
        { error: "Daily AI budget cap reached. Please use the manual form below." },
        { status: 429 }
      );
    }

    const ip = req.headers.get("x-forwarded-for") || "local";
    const now = Date.now();
    const record = ipHits.get(ip) || { count: 0, resetAt: now + 60_000 };
    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + 60_000;
    }
    if (record.count >= 10) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute or fill the form manually." },
        { status: 429 }
      );
    }
    record.count++;
    ipHits.set(ip, record);

    const body = await req.json();
    const promptText = typeof body.text === "string" ? body.text.trim() : "";
    if (!promptText || promptText.length > 1500) {
      return NextResponse.json(
        { error: "Description must be between 1 and 1500 characters." },
        { status: 400 }
      );
    }

    dailyRequests++;
    const validIds = MODELS.map((m) => `${m.id} (${m.name})`).join(", ");

    const systemPrompt = `Extract LLM workload lines from the user's description.
Map models ONLY to these exact IDs: ${validIds}. If unsure, default to "gpt-4o".
Estimate reasonable token counts if not explicitly stated (e.g., short chat = 500 input / 150 output, long system prompt = 3000 input, tagging = 20 output).
List every field name you had to guess/estimate in "inferredFields" (e.g., ["inputTokens", "outputTokens", "cachedPrefixShare"]).`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            lines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  modelId: { type: Type.STRING },
                  requestsPerMonth: { type: Type.NUMBER },
                  inputTokens: { type: Type.NUMBER },
                  outputTokens: { type: Type.NUMBER },
                  task: { type: Type.STRING, enum: ["chat", "classification", "summarisation", "code", "rag", "agentic"] },
                  quality: { type: Type.STRING, enum: ["frontier", "good_enough", "cheapest"] },
                  cachedPrefixShare: { type: Type.NUMBER },
                  batchShare: { type: Type.NUMBER },
                  inferredFields: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ["modelId", "requestsPerMonth", "inputTokens", "outputTokens", "task", "quality", "cachedPrefixShare", "batchShare", "inferredFields"],
              },
            },
          },
          required: ["lines"],
        },
      },
    });

    const rawJson = JSON.parse(response.text || "{}");
    const parsed = intakeResponseSchema.safeParse(rawJson);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "AI output failed validation. Please enter your workload manually." },
        { status: 422 }
      );
    }

    return NextResponse.json({ lines: parsed.data.lines });
  } catch (err) {
    console.error("INTAKE_ERROR:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `AI intake failed: ${msg}. Please use the manual form below.` },
      { status: 500 }
    );
  }
}