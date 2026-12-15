import { NextResponse } from "next/server";
import { MODELS } from "@/data/models";
import { intakeResponseSchema } from "@/lib/intake/schema";

const apiKey = process.env.GEMINI_API_KEY || "";

const ipHits = new Map<string, { count: number; resetAt: number }>();
let dailyRequests = 0;
let dayStart = Date.now();
const MAX_DAILY_REQUESTS = 2000;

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
    const validIds = MODELS.map((m) => `${m.id} (${m.name})`).join(", ");

    const systemPrompt = `Extract LLM workload lines from the user's description and return ONLY valid JSON matching:
{"lines":[{"modelId":"string","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"task":"chat|classification|summarisation|code|rag|agentic","quality":"frontier|good_enough|cheapest","cachedPrefixShare":number,"batchShare":number,"inferredFields":["string"]}]}
Map models ONLY to these exact IDs: ${validIds}. If unsure, default to "gpt-4o".
Estimate reasonable token counts if not stated (short chat = 500 input / 150 output, long system prompt = 3000 input, tagging = 20 output).
List every field name you had to estimate in "inferredFields".`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(6500),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: promptText }] }],
          generationConfig: {
            responseMimeType: "application/json",
            thinkingConfig: { thinkingBudget: 0 },
          },
        }),
      }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API ${res.status}: ${errText.slice(0, 180)}`);
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = intakeResponseSchema.safeParse(JSON.parse(rawText));

    if (!parsed.success) {
      return NextResponse.json(
        { error: "AI output failed validation. Please enter your workload manually." },
        { status: 422 }
      );
    }

    return NextResponse.json({ lines: parsed.data.lines });
  } catch (err) {
    console.error("INTAKE_ERROR:", err);
    const msg = err instanceof Error ? err.message : "Request timed out";
    return NextResponse.json(
      { error: `AI intake unavailable (${msg}). Please use the manual form below.` },
      { status: 500 }
    );
  }
}