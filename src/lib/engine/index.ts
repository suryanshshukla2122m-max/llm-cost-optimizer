import type {
  CostOptions,
  LeverSavings,
  LineResult,
  ModelOption,
  ModelSpec,
  Quality,
  TaskType,
  Tier,
  WorkloadLine,
  WorkloadResult,
} from "./types";

/** Meterline's committed-capacity discount: a flat 20% off list price. */
export const METERLINE_DISCOUNT = 0.2;
/** Assumed share of cacheable tokens that hit the cache; the rest pay the write rate. */
export const CACHE_HIT_RATE = 0.9;
/** Shorter prefixes are not cacheable (conservative; providers differ). */
export const MIN_CACHE_TOKENS = 1024;
export const HIGH_SAVINGS = 1000;
export const LOW_SAVINGS = 50;

/** Lowest model class that is acceptable per task type and quality requirement. */
export const MIN_TIER: Record<TaskType, Record<Quality, Tier>> = {
  chat: { frontier: 3, good_enough: 2, cheapest: 1 },
  classification: { frontier: 3, good_enough: 1, cheapest: 1 },
  summarisation: { frontier: 3, good_enough: 2, cheapest: 1 },
  code: { frontier: 3, good_enough: 2, cheapest: 2 },
  rag: { frontier: 3, good_enough: 2, cheapest: 1 },
  agentic: { frontier: 3, good_enough: 3, cheapest: 2 },
};

/** Assumed share of requests that are "easy" enough for a small model. */
const EASY_SHARE: Record<TaskType, number> = {
  chat: 0.5,
  classification: 0.8,
  summarisation: 0.3,
  code: 0.2,
  rag: 0.4,
  agentic: 0.1,
};

/** Routed share: full easy share if "cheapest", half if "good enough", none if "frontier". */
export function routingShare(task: TaskType, quality: Quality): number {
  if (quality === "frontier") return 0;
  return quality === "good_enough" ? EASY_SHARE[task] * 0.5 : EASY_SHARE[task];
}

/** Monthly cost of one line on one model, with optional caching and batch. */
export function monthlyCost(
  model: ModelSpec,
  line: WorkloadLine,
  opts: CostOptions = {},
): number {
  const { cache = false, batch = false } = opts;
  const prefix = line.inputTokens * line.cachedPrefixShare;
  const useCache =
    cache && model.cacheReadPer1M !== undefined && prefix >= MIN_CACHE_TOKENS;
  const cachedTokens = useCache ? prefix : 0;
  const read = model.cacheReadPer1M ?? 0;
  const write = model.cacheWritePer1M ?? model.inputPer1M;

  let cachePart =
    cachedTokens * (CACHE_HIT_RATE * read + (1 - CACHE_HIT_RATE) * write);
  let otherPart =
    (line.inputTokens - cachedTokens) * model.inputPer1M +
    line.outputTokens * model.outputPer1M;

  if (batch && model.batchMultiplier !== undefined) {
    const factor = 1 - line.batchShare * (1 - model.batchMultiplier);
    otherPart *= factor;
    if (model.batchDiscountsCache !== false) cachePart *= factor;
  }
  return ((cachePart + otherPart) * line.requestsPerMonth) / 1_000_000;
}

function tradeoff(model: ModelSpec, current: ModelSpec): string {
  const parts: string[] = [];
  if (model.id === current.id) {
    parts.push("Your current model");
  } else {
    if (model.tier < current.tier) parts.push("Lower quality class than your current model");
    else if (model.tier === current.tier) parts.push("Same quality class");
    else parts.push("Higher quality class");
    if (model.provider !== current.provider) parts.push(`needs a ${model.provider} integration`);
  }
  if (model.cacheReadPer1M === undefined) parts.push("no prompt caching");
  if (model.batchMultiplier === undefined) parts.push("no batch API");
  return parts.join("; ");
}

/**
 * Lever order (each lever is measured on the cost left by the previous one):
 * 1. Downgrade: the model choice decides which cache and batch prices apply.
 * 2. Caching: on the recommended model only, never on a model we replaced.
 * 3. Batch: applied after caching; cached tokens are discounted only if the provider stacks them.
 * 4. Routing: easy traffic goes to the cheapest small model, priced with the same levers.
 * 5. Committed capacity: a flat discount on whatever spend remains.
 */
export function analyseLine(line: WorkloadLine, models: ModelSpec[]): LineResult {
  const current = models.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const minTier = MIN_TIER[line.task][line.quality];
  const currentCost = monthlyCost(current, line);

  // 1. Downgrade
  const ranked = models
    .filter((m) => m.recommendable && m.tier >= minTier)
    .map((model) => ({ model, cost: monthlyCost(model, line) }))
    .sort((a, b) => a.cost - b.cost);
  const best = ranked[0];
  const switching =
    best !== undefined && best.model.id !== current.id && best.cost < currentCost;
  const recommended = switching ? best.model : current;
  const afterDowngrade = switching ? best.cost : currentCost;

  // 2. Caching
  const cachedCost = monthlyCost(recommended, line, { cache: true });
  const useCache = cachedCost < afterDowngrade;
  const afterCache = useCache ? cachedCost : afterDowngrade;

  // 3. Batch
  const afterBatch = Math.min(
    afterCache,
    monthlyCost(recommended, line, { cache: useCache, batch: true }),
  );

  // 4. Routing
  const share = routingShare(line.task, line.quality);
  let afterRouting = afterBatch;
  let routingModel: ModelSpec | null = null;
  if (recommended.tier > 1 && share > 0) {
    const small = models
      .filter((m) => m.recommendable && m.tier === 1)
      .map((model) => ({
        model,
        cost: monthlyCost(model, line, { cache: useCache, batch: true }),
      }))
      .sort((a, b) => a.cost - b.cost)[0];
    if (small !== undefined) {
      const routed = (1 - share) * afterBatch + share * small.cost;
      if (routed < afterBatch) {
        afterRouting = routed;
        routingModel = small.model;
      }
    }
  }

  // 5. Committed capacity
  const committed = afterRouting * METERLINE_DISCOUNT;
  const optimizedCost = afterRouting - committed;

  const options: ModelOption[] = ranked.slice(0, 3).map(({ model, cost }) => ({
    model,
    monthlyCost: cost,
    savingsVsCurrent: currentCost - cost,
    tradeoff: tradeoff(model, current),
  }));

  const pct = currentCost > 0 ? Math.round((1 - afterDowngrade / currentCost) * 100) : 0;
  const reason = switching
    ? `${recommended.name} meets the class needed for ${line.task} at "${line.quality}" and costs ${pct}% less than ${current.name}.`
    : `${current.name} is already the cheapest model that meets your ${line.task} requirement.`;

  return {
    lineId: line.id,
    current,
    recommended,
    qualityWarning: current.tier < minTier,
    currentCost,
    optimizedCost,
    savings: {
      downgrade: currentCost - afterDowngrade,
      caching: afterDowngrade - afterCache,
      batch: afterCache - afterBatch,
      routing: afterBatch - afterRouting,
      committed,
    },
    routingModel,
    routedShare: routingModel ? share : 0,
    options,
    reason,
  };
}

export function analyseWorkload(
  lines: WorkloadLine[],
  models: ModelSpec[],
): WorkloadResult {
  const results = lines.map((l) => analyseLine(l, models));
  const byLever: LeverSavings = {
    downgrade: 0,
    caching: 0,
    batch: 0,
    routing: 0,
    committed: 0,
  };
  let currentCost = 0;
  let optimizedCost = 0;
  for (const r of results) {
    currentCost += r.currentCost;
    optimizedCost += r.optimizedCost;
    byLever.downgrade += r.savings.downgrade;
    byLever.caching += r.savings.caching;
    byLever.batch += r.savings.batch;
    byLever.routing += r.savings.routing;
    byLever.committed += r.savings.committed;
  }
  const monthlySavings = currentCost - optimizedCost;
  const withoutCommitted = monthlySavings - byLever.committed;
  return {
    lines: results,
    totals: {
      currentCost,
      optimizedCost,
      monthlySavings,
      annualSavings: monthlySavings * 12,
      byLever,
    },
    verdict:
      monthlySavings >= HIGH_SAVINGS ? "high" : monthlySavings < LOW_SAVINGS ? "low" : "medium",
    alreadyEfficient: currentCost === 0 || withoutCommitted / currentCost < 0.05,
  };
}