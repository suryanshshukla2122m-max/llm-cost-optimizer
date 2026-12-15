import { describe, expect, it } from "vitest";
import { intakeResponseSchema } from "@/lib/intake/schema";

describe("intake LLM schema validation", () => {
  it("accepts valid structured output with inferred fields", () => {
    const valid = {
      lines: [
        {
          modelId: "gpt-4o",
          requestsPerMonth: 40000,
          inputTokens: 3000,
          outputTokens: 300,
          task: "chat",
          quality: "good_enough",
          cachedPrefixShare: 0.6,
          batchShare: 0,
          inferredFields: ["inputTokens", "outputTokens"],
        },
      ],
    };
    expect(intakeResponseSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects malformed LLM output with invalid task or out-of-range share", () => {
    const invalid = {
      lines: [
        {
          modelId: "gpt-4o",
          requestsPerMonth: -10,
          inputTokens: 1000,
          outputTokens: 200,
          task: "unknown_task",
          quality: "cheapest",
          cachedPrefixShare: 2.5,
          batchShare: 0,
          inferredFields: [],
        },
      ],
    };
    expect(intakeResponseSchema.safeParse(invalid).success).toBe(false);
  });
});