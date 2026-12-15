import { describe, expect, it } from "vitest";
import { DEFAULT_LINES, EXAMPLE_LINES, workloadSchema } from "@/lib/workload";

describe("workload schema", () => {
  it("accepts the default and example workloads", () => {
    expect(workloadSchema.safeParse(DEFAULT_LINES).success).toBe(true);
    expect(workloadSchema.safeParse(EXAMPLE_LINES).success).toBe(true);
  });

  it("rejects an unknown model id", () => {
    const bad = [{ ...DEFAULT_LINES[0], modelId: "not-a-model" }];
    expect(workloadSchema.safeParse(bad).success).toBe(false);
  });

  it("rejects shares outside 0 to 1 and empty workloads", () => {
    const bad = [{ ...DEFAULT_LINES[0], cachedPrefixShare: 1.5 }];
    expect(workloadSchema.safeParse(bad).success).toBe(false);
    expect(workloadSchema.safeParse([]).success).toBe(false);
  });
});