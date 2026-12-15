import { describe, expect, it } from "vitest";
import {
  METERLINE_DISCOUNT,
  analyseLine,
  analyseWorkload,
  monthlyCost,
} from "@/lib/engine";
import type { ModelSpec, WorkloadLine } from "@/lib/engine/types";

const common = {
  recommendable: true,
  sourceUrl: "https://example.com",
  checkedOn: "2026-12-15",
};
const big: ModelSpec = { ...common, id: "big", provider: "A", name: "Big", tier: 3, inputPer1M: 10, outputPer1M: 40, cacheReadPer1M: 1, cacheWritePer1M: 12.5, batchMultiplier: 0.5 };
const mid: ModelSpec = { ...common, id: "mid", provider: "A", name: "Mid", tier: 2, inputPer1M: 2, outputPer1M: 8, cacheReadPer1M: 0.2, cacheWritePer1M: 2.5, batchMultiplier: 0.5 };
const small: ModelSpec = { ...common, id: "small", provider: "A", name: "Small", tier: 1, inputPer1M: 0.2, outputPer1M: 0.8, cacheReadPer1M: 0.02, cacheWritePer1M: 0.25, batchMultiplier: 0.5 };
const plain: ModelSpec = { ...common, id: "plain", provider: "B", name: "Plain", tier: 2, inputPer1M: 1, outputPer1M: 4 };

const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1",
  modelId: "big",
  requestsPerMonth: 1000,
  inputTokens: 4000,
  outputTokens: 500,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.5,
  batchShare: 0.4,
  ...over,
});

describe("cost engine", () => {
  it("computes the current monthly cost from per-token prices", () => {
    const l = line({ inputTokens: 2000, cachedPrefixShare: 0, batchShare: 0 });
    // (2000 * 10 + 500 * 40) / 1e6 * 1000 requests = 40
    expect(monthlyCost(big, l)).toBeCloseTo(40, 6);
  });

  it("recommends the cheapest model that meets the quality tier", () => {
    const r = analyseLine(line(), [big, mid, small, plain]);
    expect(r.recommended.id).toBe("plain");
    expect(r.options.map((o) => o.model.id)).toEqual(["plain", "mid", "big"]);
  });

  it("never downgrades below the class when the user says must stay frontier", () => {
    const r = analyseLine(line({ quality: "frontier" }), [big, mid, small, plain]);
    expect(r.recommended.id).toBe("big");
    expect(r.savings.downgrade).toBe(0);
    expect(r.savings.routing).toBe(0);
    expect(r.routingModel).toBeNull();
  });

  it("does not double count: caching is measured on the recommended model, not the replaced one", () => {
    const models = [big, plain];
    const l = line();
    const r = analyseLine(l, models);
    const naiveCachingOnOldModel = monthlyCost(big, l) - monthlyCost(big, l, { cache: true });
    expect(r.recommended.id).toBe("plain");
    expect(naiveCachingOnOldModel).toBeGreaterThan(0);
    expect(r.savings.caching).toBe(0);
  });

  it("lever savings add up exactly to the total reduction", () => {
    const r = analyseLine(line(), [big, mid, small]);
    const s = r.savings;
    expect(s.downgrade).toBeGreaterThan(0);
    expect(s.caching).toBeGreaterThan(0);
    expect(s.batch).toBeGreaterThan(0);
    expect(s.routing).toBeGreaterThan(0);
    const sum = s.downgrade + s.caching + s.batch + s.routing + s.committed;
    expect(sum).toBeCloseTo(r.currentCost - r.optimizedCost, 6);
    expect(r.optimizedCost).toBeLessThanOrEqual(r.currentCost);
  });

  it("gives no batch savings without batchable traffic or a batch API", () => {
    const none = analyseLine(line({ batchShare: 0 }), [big, mid, small]);
    expect(none.savings.batch).toBe(0);
    const noApi = analyseLine(line({ modelId: "mid" }), [mid, plain]);
    expect(noApi.recommended.id).toBe("plain");
    expect(noApi.savings.batch).toBe(0);
  });

  it("applies the flat 20% committed discount to what is left after the other levers", () => {
    const r = analyseLine(line(), [big, mid, small]);
    const s = r.savings;
    const remaining = r.currentCost - (s.downgrade + s.caching + s.batch + s.routing);
    expect(s.committed).toBeCloseTo(remaining * METERLINE_DISCOUNT, 6);
  });

  it("says so when the setup is already efficient", () => {
    const result = analyseWorkload(
      [line({ modelId: "small", task: "classification", quality: "cheapest", cachedPrefixShare: 0, batchShare: 0 })],
      [small, mid],
    );
    expect(result.totals.byLever.downgrade).toBe(0);
    expect(result.alreadyEfficient).toBe(true);
    expect(result.verdict).toBe("low");
  });

  it("throws a clear error for an unknown model id", () => {
    expect(() => analyseLine(line({ modelId: "nope" }), [big])).toThrow("Unknown model");
  });
});