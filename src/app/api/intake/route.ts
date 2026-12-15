import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { MODELS } from "@/data/models";
import { intakeResponseSchema } from "@/lib/intake/schema";

const apiKey = process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({
  apiKey,
  httpOptions: { apiVersion: "v1beta" },
});

const ipHits = new Map<string, { count: number; resetAt: number }>();
let dailyRequests = 0;
let dayStart = Date.now();
const MAX_DAILY_REQUESTS = 2000;
let cachedModelId: string | null = null;

async function resolveFlashModel(): Promise<string> {
  if (cachedModelId) return cachedModelId;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`,
    { signal: AbortSignal.timeout(4000) }
  );
  if (!res.ok) {
    throw new Error(`Model list failed (${res.status})`);
  }
  const data = (await res.json()) as {
    models?: { name: string; supportedGenerationMethods?: string[] }[];
  };
  const valid = (data.models || []).filter(
    (m) =>
      m.supportedGenerationMethods?.includes("generateContent") &&
      !m.name.includes("tts") &&
      !m.name.includes("audio") &&
      !m.name.includes("image") &&
      !m.name.includes("embedding") &&
      !m.name.includes("robotics")
  );
  const flash =
    valid.find((m) => m.name.includes("flash-lite")) ||
    valid.find((m) => m.name.includes("flash")) ||
    valid[0];
  if (!flash) {
    throw new Error("No text Gemini model available for this API key.");
  }
  cachedModelId = flash.name.replace(/^models\//, "");
  return cachedModelId;
}

export async function POST(req: Request) {
  try {
    if (!apiKey) {
      return NextResponse.json(
        { error: "Server missing GEMINI_API_KEY. Please use the manual form below." },
        { status: 500 }
      );
    }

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
    const modelName = await resolveFlashModel();
    const validIds = MODELS.map((m) => `${m.id} (${m.name})`).join(", ");

    const systemPrompt = `Extract LLM workload lines from the user's description.
Map models ONLY to these exact IDs: ${validIds}. If unsure, default to "gpt-4o".
Estimate reasonable token counts if not explicitly stated (e.g., short chat = 500 input / 150 output, long system prompt = 3000 input, tagging = 20 output).
List every field name you had to guess/estimate in "inferredFields" (e.g., ["inputTokens", "outputTokens", "cachedPrefixShare"]).`;

    const generatePromise = ai.models.generateContent({
      model: modelName,
      contents: promptText,
      config: {
        systemInstruction: systemPrompt,
        thinkingConfig: { thinkingBudget: 0 },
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
                  task: {
                    type: Type.STRING,
                    enum: ["chat", "classification", "summarisation", "code", "rag", "agentic"],
                  },
                  quality: {
                    type: Type.STRING,
                    enum: ["frontier", "good_enough", "cheapest"],
                  },
                  cachedPrefixShare: { type: Type.NUMBER },
                  batchShare: { type: Type.NUMBER },
                  inferredFields: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: [
                  "modelId",
                  "requestsPerMonth",
                  "inputTokens",
                  "outputTokens",
                  "task",
                  "quality",
                  "cachedPrefixShare",
                  "batchShare",
                  "inferredFields",
                ],
              },
            },
          },
          required: ["lines"],
        },
      },
    });

    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("AI request timed out after 8s")), 8000)
    );

    const response = await Promise.race([generatePromise, timeoutPromise]);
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
      { error: `AI intake unavailable (${msg}). Please use the manual form below.` },
      { status: 500 }
    );
  }
}