import { z } from "zod";
import { getModel } from "@/data/models";
import type { WorkloadLine } from "@/lib/engine/types";

export const STORAGE_KEY = "llm-cost-optimizer:v1";

export const TASKS = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

export const TASK_LABELS: Record<(typeof TASKS)[number], string> = {
  chat: "Chat assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<(typeof QUALITIES)[number], string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

export const lineSchema = z.object({
  id: z.string().min(1),
  modelId: z.string().refine((id) => getModel(id) !== undefined, "Unknown model"),
  requestsPerMonth: z.number().min(0).max(10_000_000_000),
  inputTokens: z.number().min(0).max(2_000_000),
  outputTokens: z.number().min(0).max(1_000_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
});

export const workloadSchema = z.array(lineSchema).min(1).max(10);

export function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    modelId: "gpt-4o",
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0,
    batchShare: 0,
  };
}

export const DEFAULT_LINES: WorkloadLine[] = [
  {
    id: "line-1",
    modelId: "gpt-4o",
    requestsPerMonth: 40000,
    inputTokens: 3500,
    outputTokens: 350,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0.7,
    batchShare: 0,
  },
];

/** The example from the brief: a support bot plus a nightly ticket-tagging job. */
export const EXAMPLE_LINES: WorkloadLine[] = [
  ...DEFAULT_LINES.map((l) => ({ ...l, id: "example-1" })),
  {
    id: "example-2",
    modelId: "gpt-4o",
    requestsPerMonth: 200000,
    inputTokens: 1800,
    outputTokens: 30,
    task: "classification",
    quality: "cheapest",
    cachedPrefixShare: 0.7,
    batchShare: 1,
  },
];