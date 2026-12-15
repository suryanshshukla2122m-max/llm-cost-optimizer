import { z } from "zod";
import { QUALITIES, TASKS } from "@/lib/workload";

export const intakeLineSchema = z.object({
  modelId: z.string(),
  requestsPerMonth: z.number().min(1),
  inputTokens: z.number().min(1),
  outputTokens: z.number().min(1),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()),
});

export const intakeResponseSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(10),
});