export type Tier = 1 | 2 | 3; // 1 = small, 2 = mid, 3 = frontier
export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";

export interface ModelSpec {
  id: string;
  provider: string;
  name: string;
  tier: Tier;
  inputPer1M: number;
  outputPer1M: number;
  cacheReadPer1M?: number;
  cacheWritePer1M?: number;
  /** 0.5 means 50% of list price. Undefined means no batch API. */
  batchMultiplier?: number;
  /** false if the batch discount does not apply to cached input tokens. */
  batchDiscountsCache?: boolean;
  /** false for older models: selectable as "current", never recommended. */
  recommendable: boolean;
  sourceUrl: string;
  checkedOn: string;
  note?: string;
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: Quality;
  /** 0 to 1: share of input tokens that is a repeated prefix. */
  cachedPrefixShare: number;
  /** 0 to 1: share of requests that can wait up to 24 hours. */
  batchShare: number;
}

export interface CostOptions {
  cache?: boolean;
  batch?: boolean;
}

export interface LeverSavings {
  downgrade: number;
  caching: number;
  batch: number;
  routing: number;
  committed: number;
}

export interface ModelOption {
  model: ModelSpec;
  monthlyCost: number;
  savingsVsCurrent: number;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  current: ModelSpec;
  recommended: ModelSpec;
  qualityWarning: boolean;
  currentCost: number;
  optimizedCost: number;
  savings: LeverSavings;
  routingModel: ModelSpec | null;
  routedShare: number;
  options: ModelOption[];
  reason: string;
}

export interface WorkloadResult {
  lines: LineResult[];
  totals: {
    currentCost: number;
    optimizedCost: number;
    monthlySavings: number;
    annualSavings: number;
    byLever: LeverSavings;
  };
  verdict: "high" | "medium" | "low";
  alreadyEfficient: boolean;
}