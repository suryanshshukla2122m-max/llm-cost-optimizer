import {
  CACHE_HIT_RATE,
  METERLINE_DISCOUNT,
  MIN_CACHE_TOKENS,
} from "@/lib/engine";
import type {
  LeverSavings,
  Tier,
  WorkloadLine,
  WorkloadResult,
} from "@/lib/engine/types";
import { money } from "@/lib/format";
import { TASK_LABELS } from "@/lib/workload";
import LeadCapture from "./LeadCapture";

const TIER_LABEL: Record<Tier, string> = { 3: "Frontier", 2: "Mid", 1: "Small" };
const LEVERS: [keyof LeverSavings, string][] = [
  ["downgrade", "Model downgrade"],
  ["caching", "Prompt caching"],
  ["batch", "Batch pricing"],
  ["routing", "Routing"],
  ["committed", "Meterline committed capacity (20%)"],
];

function Stat({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const tone = highlight
    ? "border-emerald-600/40 bg-emerald-500/10"
    : "border-black/10 bg-black/5 dark:border-white/15 dark:bg-white/5";
  return (
    <div className={`rounded-2xl border p-5 ${tone}`}>
      <p className="text-sm opacity-80">{label}</p>
      <p className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">{value}</p>
    </div>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-black/15 bg-black/5 p-5 dark:border-white/20 dark:bg-white/5">
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-1 text-sm opacity-90">{children}</p>
    </div>
  );
}

function Verdict({ result }: { result: WorkloadResult }) {
  const { verdict, alreadyEfficient, totals } = result;
  if (verdict === "low") {
    return (
      <Notice title="Honest take: there is very little to save here">
        Your estimated saving is under $50 a month, so we will not invent savings. Your setup
        looks efficient already.
      </Notice>
    );
  }
  if (alreadyEfficient) {
    return (
      <Notice title="Your model choices are already efficient">
        Almost all of the remaining saving, about {money(totals.byLever.committed)} a month, comes
        from Meterline&apos;s committed-capacity discount rather than from changing models.
      </Notice>
    );
  }
  if (verdict === "high") {
    return (
      <Notice title="This is worth a conversation with Meterline">
        You could save about {money(totals.monthlySavings)} a month. Meterline&apos;s committed
        capacity and routing gateway can help you capture more of it.
      </Notice>
    );
  }
  return null;
}

export default function Results({
  lines,
  result,
  showLeadCapture = true,
}: {
  lines: WorkloadLine[];
  result: WorkloadResult;
  showLeadCapture?: boolean;
}) {
  const { totals } = result;
  const maxLever = Math.max(...LEVERS.map(([key]) => totals.byLever[key]), 1);

  return (
    <section aria-labelledby="results-heading" className="mt-12 space-y-10">
      <h2 id="results-heading" className="text-2xl font-semibold">
        Your report
      </h2>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Current monthly spend" value={money(totals.currentCost)} />
        <Stat label="Optimised monthly spend" value={money(totals.optimizedCost)} />
        <Stat label="Potential annual savings" value={money(totals.annualSavings)} highlight />
      </div>

      <Verdict result={result} />

      <div>
        <h3 className="mb-3 text-lg font-semibold">Line by line</h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">
              Current model, recommended change and monthly saving for each workload line
            </caption>
            <thead>
              <tr className="border-b border-black/15 dark:border-white/20">
                <th scope="col" className="py-2 pr-4">Line</th>
                <th scope="col" className="py-2 pr-4">Today</th>
                <th scope="col" className="py-2 pr-4">Recommended</th>
                <th scope="col" className="py-2 text-right">Monthly saving</th>
              </tr>
            </thead>
            <tbody>
              {result.lines.map((r, i) => (
                <tr key={r.lineId} className="border-b border-black/10 align-top dark:border-white/10">
                  <th scope="row" className="py-3 pr-4 font-medium">
                    {i + 1}. {TASK_LABELS[lines[i].task]}
                  </th>
                  <td className="py-3 pr-4">
                    {r.current.name}
                    <br />
                    <span className="opacity-70">{money(r.currentCost)} / month</span>
                  </td>
                  <td className="py-3 pr-4">
                    <strong>{r.recommended.name}</strong>
                    <br />
                    <span className="opacity-80">{r.reason}</span>
                    {r.routingModel ? (
                      <>
                        <br />
                        <span className="opacity-80">
                          Also route {Math.round(r.routedShare * 100)}% of easy requests to{" "}
                          {r.routingModel.name}.
                        </span>
                      </>
                    ) : null}
                    {r.qualityWarning ? (
                      <>
                        <br />
                        <span className="font-medium">
                          Note: your current model may be below the quality class you asked for.
                        </span>
                      </>
                    ) : null}
                  </td>
                  <td className="py-3 text-right font-semibold">
                    {money(r.currentCost - r.optimizedCost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">Top model options per line</h3>
        <div className="space-y-6">
          {result.lines.map((r, i) => (
            <div key={r.lineId}>
              <h4 className="mb-2 text-sm font-semibold opacity-80">
                Line {i + 1}: {TASK_LABELS[lines[i].task]}
              </h4>
              <ul className="grid gap-3 sm:grid-cols-3">
                {r.options.map((o) => (
                  <li
                    key={o.model.id}
                    className="rounded-xl border border-black/10 p-4 text-sm dark:border-white/15"
                  >
                    <p className="font-semibold">{o.model.name}</p>
                    <p className="opacity-70">
                      {o.model.provider} · {TIER_LABEL[o.model.tier]} class
                    </p>
                    <p className="mt-2 text-lg font-bold">{money(o.monthlyCost)} / month</p>
                    <p className="mt-1 opacity-80">{o.tradeoff}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold">Where the savings come from</h3>
        <ul className="space-y-3">
          {LEVERS.map(([key, label]) => (
            <li key={key}>
              <div className="flex justify-between text-sm">
                <span>{label}</span>
                <span className="font-semibold">{money(totals.byLever[key])} / month</span>
              </div>
              <div aria-hidden="true" className="mt-1 h-3 rounded-full bg-black/10 dark:bg-white/15">
                <div
                  className="h-3 rounded-full bg-emerald-600"
                  style={{ width: `${Math.max((totals.byLever[key] / maxLever) * 100, 1)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </div>

      <details className="rounded-xl border border-black/10 p-4 text-sm dark:border-white/15">
        <summary className="cursor-pointer font-medium">How we calculate this</summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5">
          <li>
            <strong>Model downgrade first:</strong> the model you end up on decides which cache and
            batch prices apply, so everything else is measured on it.
          </li>
          <li>
            <strong>Prompt caching:</strong> only on the recommended model, assuming a{" "}
            {Math.round(CACHE_HIT_RATE * 100)}% cache hit rate and prefixes of at least{" "}
            {MIN_CACHE_TOKENS} tokens.
          </li>
          <li>
            <strong>Batch pricing:</strong> applied to the share of requests that can wait 24 hours,
            after caching.
          </li>
          <li>
            <strong>Routing:</strong> easy requests go to the cheapest small model; the share per
            task is an assumption (for example 50% for chat) and is halved for &quot;good enough&quot;
            and zero for &quot;must stay frontier&quot;.
          </li>
          <li>
            <strong>Committed capacity:</strong> a flat {Math.round(METERLINE_DISCOUNT * 100)}% off
            list price on the spend that remains.
          </li>
        </ol>
        <p className="mt-3 opacity-80">
          Current spend assumes list prices with no caching or batch today. All maths is
          deterministic code; no AI is used to calculate savings.
        </p>
      </details>

      {showLeadCapture && <LeadCapture lines={lines} result={result} />}
    </section>
  );
}