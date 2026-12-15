import type { ModelSpec } from "@/lib/engine/types";

const CHECKED = "2026-12-15";
const OPENAI = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC = "https://platform.claude.com/docs/en/about-claude/pricing";
const GOOGLE = "https://ai.google.dev/gemini-api/docs/pricing";
const MISTRAL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ = "https://console.groq.com/docs/models";

export const MODELS: ModelSpec[] = [
  // OpenAI (cache write = 30-minute write rate for GPT-6 models)
  { id: "gpt-6-3-astra", provider: "OpenAI", name: "GPT-6.3 Astra", tier: 3, inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.4, cacheWritePer1M: 10, batchMultiplier: 0.5, recommendable: true, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-6-2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", tier: 2, inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWritePer1M: 2.5, batchMultiplier: 0.5, recommendable: true, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", tier: 1, inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchMultiplier: 0.5, recommendable: true, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-5-5", provider: "OpenAI", name: "GPT-5.5", tier: 3, inputPer1M: 5, outputPer1M: 30, cacheReadPer1M: 0.5, batchMultiplier: 0.5, recommendable: false, sourceUrl: OPENAI, checkedOn: CHECKED, note: "Prior generation; short-context (<272K) rates." },
  { id: "gpt-5-4", provider: "OpenAI", name: "GPT-5.4", tier: 2, inputPer1M: 2.5, outputPer1M: 15, cacheReadPer1M: 0.25, batchMultiplier: 0.5, recommendable: false, sourceUrl: OPENAI, checkedOn: CHECKED, note: "Prior generation; short-context (<272K) rates." },
  { id: "gpt-4-1", provider: "OpenAI", name: "GPT-4.1", tier: 2, inputPer1M: 2, outputPer1M: 8, cacheReadPer1M: 0.5, batchMultiplier: 0.5, recommendable: false, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-4o", provider: "OpenAI", name: "GPT-4o", tier: 2, inputPer1M: 2.5, outputPer1M: 10, cacheReadPer1M: 1.25, batchMultiplier: 0.5, recommendable: false, sourceUrl: OPENAI, checkedOn: CHECKED },
  { id: "gpt-4o-mini", provider: "OpenAI", name: "GPT-4o mini", tier: 1, inputPer1M: 0.15, outputPer1M: 0.6, cacheReadPer1M: 0.075, batchMultiplier: 0.5, recommendable: false, sourceUrl: OPENAI, checkedOn: CHECKED },

  // Anthropic (cache write = 5-minute write rate; Haiku 5.5 = prompts up to 100K tokens)
  { id: "claude-fable-5-2", provider: "Anthropic", name: "Claude Fable 5.2", tier: 3, inputPer1M: 8, outputPer1M: 40, cacheReadPer1M: 0.2, cacheWritePer1M: 10, batchMultiplier: 0.5, recommendable: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-opus-5-5", provider: "Anthropic", name: "Claude Opus 5.5", tier: 3, inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, cacheWritePer1M: 5, batchMultiplier: 0.5, recommendable: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5", tier: 2, inputPer1M: 2, outputPer1M: 10, cacheReadPer1M: 0.1, cacheWritePer1M: 2.5, batchMultiplier: 0.5, recommendable: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED },
  { id: "claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", tier: 1, inputPer1M: 0.1, outputPer1M: 0.5, cacheReadPer1M: 0.01, cacheWritePer1M: 0.125, batchMultiplier: 0.5, recommendable: true, sourceUrl: ANTHROPIC, checkedOn: CHECKED, note: "Rates for prompts up to 100K tokens; above that Haiku 5.5 costs 5x." },
  { id: "claude-haiku-4-5", provider: "Anthropic", name: "Claude Haiku 4.5", tier: 1, inputPer1M: 1, outputPer1M: 5, cacheReadPer1M: 0.1, cacheWritePer1M: 1.25, batchMultiplier: 0.5, recommendable: false, sourceUrl: ANTHROPIC, checkedOn: CHECKED },

  // Google (implicit caching: no write fee; cache storage fees are ignored; batch does not discount cached input)
  { id: "gemini-4-argon", provider: "Google", name: "Gemini 4 Argon", tier: 3, inputPer1M: 4, outputPer1M: 20, cacheReadPer1M: 0.2, batchMultiplier: 0.5, batchDiscountsCache: false, recommendable: true, sourceUrl: GOOGLE, checkedOn: CHECKED, note: "Rates effective 1 Dec 2026 (intro rate was half)." },
  { id: "gemini-3-5-flash", provider: "Google", name: "Gemini 3.5 Flash", tier: 2, inputPer1M: 1.5, outputPer1M: 9, cacheReadPer1M: 0.15, batchMultiplier: 0.5, batchDiscountsCache: false, recommendable: true, sourceUrl: GOOGLE, checkedOn: CHECKED, note: "Verify on the live page; newer Flash models exist." },
  { id: "gemini-3-1-flash-lite", provider: "Google", name: "Gemini 3.1 Flash-Lite", tier: 1, inputPer1M: 0.25, outputPer1M: 1.5, cacheReadPer1M: 0.025, batchMultiplier: 0.5, batchDiscountsCache: false, recommendable: true, sourceUrl: GOOGLE, checkedOn: CHECKED },
  { id: "gemini-3-1-pro", provider: "Google", name: "Gemini 3.1 Pro Preview", tier: 3, inputPer1M: 2, outputPer1M: 12, cacheReadPer1M: 0.2, batchMultiplier: 0.5, batchDiscountsCache: false, recommendable: false, sourceUrl: GOOGLE, checkedOn: CHECKED, note: "Prompts up to 200K tokens." },

  // Mistral
  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", tier: 2, inputPer1M: 0.7, outputPer1M: 2.1, cacheReadPer1M: 0.07, batchMultiplier: 0.5, recommendable: true, sourceUrl: MISTRAL, checkedOn: CHECKED, note: "Batch multiplier assumed 50%; confirm on the Batch tab." },
  { id: "mistral-small-4", provider: "Mistral", name: "Mistral Small 4", tier: 1, inputPer1M: 0.15, outputPer1M: 0.6, batchMultiplier: 0.5, recommendable: true, sourceUrl: MISTRAL, checkedOn: CHECKED },
  { id: "ministral-3-3b", provider: "Mistral", name: "Ministral 3 (3B)", tier: 1, inputPer1M: 0.1, outputPer1M: 0.1, batchMultiplier: 0.5, recommendable: true, sourceUrl: MISTRAL, checkedOn: CHECKED },

  // DeepSeek (peak-hour rates, no batch API; only two models are offered)
  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro", tier: 2, inputPer1M: 1.32, outputPer1M: 3.96, cacheReadPer1M: 0.044, recommendable: true, sourceUrl: DEEPSEEK, checkedOn: CHECKED, note: "Peak rate; off-peak is half." },
  { id: "deepseek-v4-1-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", tier: 1, inputPer1M: 0.3, outputPer1M: 1.2, cacheReadPer1M: 0.006, recommendable: true, sourceUrl: DEEPSEEK, checkedOn: CHECKED, note: "Peak rate; off-peak is half." },

  // Open-weight models served by Groq
  { id: "groq-gpt-oss-120b", provider: "Groq (open-weight)", name: "gpt-oss-120b on Groq", tier: 2, inputPer1M: 0.15, outputPer1M: 0.6, batchMultiplier: 0.5, recommendable: true, sourceUrl: GROQ, checkedOn: CHECKED, note: "Batch 50% per a third-party summary; verify." },
  { id: "groq-gpt-oss-20b", provider: "Groq (open-weight)", name: "gpt-oss-20b on Groq", tier: 1, inputPer1M: 0.075, outputPer1M: 0.3, batchMultiplier: 0.5, recommendable: true, sourceUrl: GROQ, checkedOn: CHECKED },
];

export function getModel(id: string): ModelSpec | undefined {
  return MODELS.find((m) => m.id === id);
}