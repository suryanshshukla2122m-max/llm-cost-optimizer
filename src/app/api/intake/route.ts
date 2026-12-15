import { NextResponse } from "next/server";
import { MODELS } from "@/data/models";
import { intakeResponseSchema } from "@/lib/intake/schema";
import type { Quality, TaskType } from "@/lib/engine/types";

const apiKey = process.env.GEMINI_API_KEY || "";

const ipHits = new Map<string, { count: number; resetAt: number }>();
let dailyRequests = 0;
let dayStart = Date.now();
const MAX_DAILY_REQUESTS = 2000;

function parseCount(raw: string): number {
  const cleaned = raw.replace(/,/g, "").trim().toLowerCase();
  if (cleaned.endsWith("m")) return Math.round(parseFloat(cleaned) * 1_000_000);
  if (cleaned.endsWith("k")) return Math.round(parseFloat(cleaned) * 1_000);
  return Math.round(parseFloat(cleaned)) || 10_000;
}

function localFallbackExtract(text: string) {
  const clauses = text
    .split(/\b(?:and|plus|also)\b|[.;]/i)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);

  const segments = clauses.length > 0 ? clauses : [text];

  return segments.slice(0, 5).map((seg) => {
    const lower = seg.toLowerCase();
    const inferredFields: string[] = [];

    let modelId = "gpt-4o";
    if (lower.includes("opus")) modelId = "claude-opus-5-5";
    else if (lower.includes("sonnet")) modelId = "claude-sonnet-5-5";
    else if (lower.includes("haiku")) modelId = "claude-haiku-5-5";
    else if (lower.includes("gemini") && lower.includes("pro")) modelId = "gemini-3-1-pro-preview";
    else if (lower.includes("gemini") && lower.includes("flash")) modelId = "gemini-3-5-flash";
    else if (lower.includes("gemini")) modelId = "gemini-4-argon";
    else if (lower.includes("4o-mini") || lower.includes("4o mini")) modelId = "gpt-4o-mini";
    else if (lower.includes("gpt-4o") || lower.includes("gpt 4o")) modelId = "gpt-4o";
    else if (lower.includes("deepseek")) modelId = "deepseek-v4-pro";
    else if (lower.includes("mistral")) modelId = "mistral-large-4";
    else if (lower.includes("groq")) modelId = "gpt-oss-120b-groq";
    else inferredFields.push("modelId");

    let task: TaskType = "chat";
    if (/tag|classif|extract|triage|label|filter/.test(lower)) task = "classification";
    else if (/summar|digest|tldr/.test(lower)) task = "summarisation";
    else if (/code|coding|program|repo|pr\b/.test(lower)) task = "code";
    else if (/rag|search|qa|q&a|doc|knowledge/.test(lower)) task = "rag";
    else if (/agent|workflow|multi-step/.test(lower)) task = "agentic";

    const volMatch =
      lower.match(/(\d+(?:\.\d+)?\s*[km]?)\s*(?:chats?|requests?|tickets?|queries|calls?|messages?|prompts?)/i) ||
      lower.match(/(\d+(?:\.\d+)?\s*[km])\b/i);
    const requestsPerMonth = volMatch ? parseCount(volMatch[1]) : 25_000;
    if (!volMatch) inferredFields.push("requestsPerMonth");

    const hasLongPrompt = /long system|system prompt|large context|rag|doc/.test(lower);
    const inputTokens = hasLongPrompt ? 3000 : task === "classification" ? 500 : 800;
    const outputTokens = task === "classification" ? 25 : task === "code" ? 600 : 200;
    inferredFields.push("inputTokens", "outputTokens");

    const cachedPrefixShare = hasLongPrompt ? 0.7 : 0;
    const batchShare = /nightly|batch|async|offline|backfill/.test(lower) ? 1 : 0;
    if (cachedPrefixShare === 0) inferredFields.push("cachedPrefixShare");
    if (batchShare === 0) inferredFields.push("batchShare");

    const quality: Quality =
      /frontier|best|highest/.test(lower) || task === "code" ? "frontier" : "good_enough";
    inferredFields.push("quality");

    return {
      modelId,
      requestsPerMonth,
      inputTokens,
      outputTokens,
      task,
      quality,
      cachedPrefixShare,
      batchShare,
      inferredFields,
    };
  });
}

async function tryGeminiModel(model: string, systemPrompt: string, promptText: string) {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(7000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: promptText }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.1,
          maxOutputTokens: 600,
        },
      }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  const parsed = intakeResponseSchema.safeParse(JSON.parse(rawText));
  return parsed.success ? parsed.data.lines : null;
}

export async function POST(req: Request) {
  let promptText = "";
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const now = Date.now();
    const record = ipHits.get(ip) || { count: 0, resetAt: now + 60_000 };
    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + 60_000;
    }
    if (record.count >= 15) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute or fill the form manually." },
        { status: 429 }
      );
    }
    record.count++;
    ipHits.set(ip, record);

    const body = await req.json();
    promptText = typeof body.text === "string" ? body.text.trim() : "";
    if (!promptText || promptText.length > 1500) {
      return NextResponse.json(
        { error: "Description must be between 1 and 1500 characters." },
        { status: 400 }
      );
    }

    if (Date.now() - dayStart > 86_400_000) {
      dailyRequests = 0;
      dayStart = Date.now();
    }

    if (!apiKey || dailyRequests >= MAX_DAILY_REQUESTS) {
      return NextResponse.json({ lines: localFallbackExtract(promptText) });
    }

    dailyRequests++;
    const validIds = MODELS.map((m) => `${m.id} (${m.name})`).join(", ");
    const systemPrompt = `Extract LLM workload lines from the user's description and return ONLY valid JSON matching:
{"lines":[{"modelId":"string","requestsPerMonth":number,"inputTokens":number,"outputTokens":number,"task":"chat|classification|summarisation|code|rag|agentic","quality":"frontier|good_enough|cheapest","cachedPrefixShare":number,"batchShare":number,"inferredFields":["string"]}]}
Map models ONLY to these exact IDs: ${validIds}. If unsure, default to "gpt-4o".
Estimate reasonable token counts if not stated (short chat = 500 input / 150 output, long system prompt = 3000 input, tagging = 20 output).
List every field name you had to estimate in "inferredFields".`;

    const lines =
      (await tryGeminiModel("gemini-3.5-flash-lite", systemPrompt, promptText)) ||
      (await tryGeminiModel("gemini-3.5-flash", systemPrompt, promptText)) ||
      localFallbackExtract(promptText);

    return NextResponse.json({ lines });
  } catch (err) {
    console.error("INTAKE_RECOVERED:", err);
    if (promptText) {
      return NextResponse.json({ lines: localFallbackExtract(promptText) });
    }
    return NextResponse.json(
      { error: "Could not parse description. Please use the manual form below." },
      { status: 500 }
    );
  }
}