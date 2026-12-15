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

const TIER_LABEL: Record<Tier, string> = { 3: "Frontier", 2: "Mid-tier", 1: "Small" };
const LEVERS: [keyof LeverSavings, string, string][] = [
  ["downgrade", "Model downgrade", "Switching to the cheapest model meeting your quality floor"],
  ["caching", "Prompt caching", "90% hit rate assumed on repeated prefixes >= 1,024 tokens"],
  ["batch", "Batch API pricing", "50% discount on async requests that can wait 24 hours"],
  ["routing", "Easy-traffic routing", "Routing simple queries to a small model"],
  ["committed", "Meterline committed capacity (20%)", "Flat 20% volume discount on remaining spend"],
];

function Notice({
  title,
  tone = "neutral",
  children,
}: {
  title: string;
  tone?: "emerald" | "neutral";
  children: React.ReactNode;
}) {
  const styles =
    tone === "emerald"
      ? "border-emerald-300 bg-emerald-50/90 text-emerald-950"
      : "border-slate-200 bg-white text-slate-900";
  return (
    <div className={`rounded-2xl border p-5 shadow-2xs ${styles}`}>
      <div className="flex items-start gap-3">
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
            tone === "emerald"
              ? "bg-emerald-600 text-white"
              : "bg-slate-200 text-slate-700"
          }`}
        >
          {tone === "emerald" ? "✓" : "i"}
        </span>
        <div>
          <h3 className="text-sm font-bold">{title}</h3>
          <p className="mt-1 text-sm leading-relaxed opacity-90">{children}</p>
        </div>
      </div>
    </div>
  );
}

function Verdict({ result }: { result: WorkloadResult }) {
  const { verdict, alreadyEfficient, totals } = result;
  if (verdict === "low") {
    return (
      <Notice title="Honest take: your setup is already tight">
        Your estimated saving is under $50 a month, so we will not invent fake reductions. Your
        current model choices are already cost-efficient for this volume.
      </Notice>
    );
  }
  if (alreadyEfficient) {
    return (
      <Notice title="Your model choices are already well-matched">
        Almost all of the remaining saving—about {money(totals.byLever.committed)} a month—comes
        from Meterline&apos;s 20% committed-capacity discount rather than switching models.
      </Notice>
    );
  }
  if (verdict === "high") {
    return (
      <Notice tone="emerald" title="High-savings opportunity identified">
        You can cut spend by about {money(totals.monthlySavings)}/month ({money(totals.annualSavings)}
        /year) without sacrificing your quality requirements. Meterline&apos;s routing gateway and
        committed capacity can capture this automatically.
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
  const pctSaved =
    totals.currentCost > 0
      ? Math.round((totals.monthlySavings / totals.currentCost) * 100)
      : 0;

  return (
    <section aria-labelledby="results-heading" className="mt-14 space-y-8 border-t border-slate-200 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
            Step 2 · Cost Audit
          </span>
          <h2 id="results-heading" className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Your optimization report
          </h2>
        </div>
        {pctSaved > 0 && (
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 font-mono text-xs font-bold text-emerald-800">
            -{pctSaved}% total bill reduction
          </span>
        )}
      </div>

      {/* 3 Executive Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Current monthly spend
          </p>
          <p className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-slate-950 tabular-nums sm:text-4xl">
            {money(totals.currentCost)}
          </p>
          <p className="mt-1 text-xs text-slate-500">On-demand list rates</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Optimised monthly spend
          </p>
          <p className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-slate-950 tabular-nums sm:text-4xl">
            {money(totals.optimizedCost)}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-medium">
            Saves {money(totals.monthlySavings)} / month
          </p>
        </div>

        <div className="rounded-2xl border border-slate-900 bg-slate-950 p-6 text-white shadow-sm">
          <p className="text-xs font-semibold tracking-wide text-emerald-400 uppercase">
            Potential annual savings
          </p>
          <p className="mt-2 font-mono text-3xl font-extrabold tracking-tight text-white tabular-nums sm:text-4xl">
            {money(totals.annualSavings)}
          </p>
          <p className="mt-1 text-xs text-slate-400">Projected over 12 months</p>
        </div>
      </div>

      <Verdict result={result} />

      {/* Line-by-Line Breakdown Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-100 px-6 py-4">
          <h3 className="text-base font-bold text-slate-950">Line-by-line recommendations</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-sm">
            <caption className="sr-only">
              Current model, recommended change and monthly saving for each workload line
            </caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <th scope="col" className="px-6 py-3">Workload</th>
                <th scope="col" className="px-4 py-3">Current setup</th>
                <th scope="col" className="px-4 py-3">Recommended action</th>
                <th scope="col" className="px-6 py-3 text-right">Monthly saving</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {result.lines.map((r, i) => (
                <tr key={r.lineId} className="align-top transition hover:bg-slate-50/50">
                  <th scope="row" className="px-6 py-4 font-semibold text-slate-900">
                    <span className="mr-1.5 font-mono text-xs text-slate-400">0{i + 1}</span>
                    {TASK_LABELS[lines[i].task]}
                  </th>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-slate-900">{r.current.name}</p>
                    <p className="mt-0.5 font-mono text-xs text-slate-500 tabular-nums">
                      {money(r.currentCost)} / mo
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      → {r.recommended.name}
                    </span>
                    <p className="mt-1.5 leading-relaxed text-slate-600">{r.reason}</p>
                    {r.routingModel ? (
                      <p className="mt-1 text-xs font-medium text-slate-700">
                        + Route {Math.round(r.routedShare * 100)}% of easy requests to{" "}
                        <span className="font-semibold">{r.routingModel.name}</span>.
                      </p>
                    ) : null}
                    {r.qualityWarning ? (
                      <p className="mt-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800">
                        Note: your current model may be below the quality class you selected.
                      </p>
                    ) : null}
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-base font-bold text-emerald-700 tabular-nums">
                    +{money(r.currentCost - r.optimizedCost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top 3 Model Alternatives per Line */}
      <div>
        <h3 className="mb-4 text-base font-bold text-slate-950">Top 3 model options per line</h3>
        <div className="space-y-6">
          {result.lines.map((r, i) => (
            <div key={r.lineId}>
              <h4 className="mb-2.5 text-xs font-bold tracking-wider text-slate-500 uppercase">
                Line {i + 1} · {TASK_LABELS[lines[i].task]}
              </h4>
              <ul className="grid gap-4 sm:grid-cols-3">
                {r.options.map((o, idx) => (
                  <li
                    key={o.model.id}
                    className={`rounded-2xl border p-5 text-sm shadow-2xs transition ${
                      idx === 0
                        ? "border-emerald-300 bg-white ring-1 ring-emerald-500/20"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-slate-950">{o.model.name}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {o.model.provider} · {TIER_LABEL[o.model.tier]}
                        </p>
                      </div>
                      {idx === 0 && (
                        <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                          Best match
                        </span>
                      )}
                    </div>
                    <p className="mt-4 font-mono text-2xl font-extrabold text-slate-950 tabular-nums">
                      {money(o.monthlyCost)}
                      <span className="font-sans text-xs font-normal text-slate-500"> / mo</span>
                    </p>
                    <p className="mt-2.5 border-t border-slate-100 pt-2.5 text-xs leading-relaxed text-slate-600">
                      {o.tradeoff}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* 5 Optimization Levers Bar Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-950">Where the savings come from</h3>
          <span className="text-xs text-slate-500">Applied sequentially in order</span>
        </div>
        <ul className="space-y-4">
          {LEVERS.map(([key, label, desc]) => {
            const val = totals.byLever[key];
            const widthPct = val > 0 ? Math.max((val / maxLever) * 100, 2) : 0;
            return (
              <li key={key}>
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <div>
                    <span className="font-semibold text-slate-900">{label}</span>
                    <span className="ml-2 hidden text-xs text-slate-500 sm:inline">{desc}</span>
                  </div>
                  <span className="font-mono font-bold text-slate-950 tabular-nums">
                    {money(val)} / mo
                  </span>
                </div>
                <div aria-hidden="true" className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Methodology Accordion */}
      <details className="rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-2xs">
        <summary className="cursor-pointer font-bold text-slate-900 select-none">
          Methodology &amp; assumptions (no double-counting)
        </summary>
        <ol className="mt-3.5 list-decimal space-y-2 pl-5 text-slate-600">
          <li>
            <strong className="text-slate-900">Model downgrade first:</strong> the model you end up
            on decides which cache and batch prices apply, so every downstream discount is measured
            on it.
          </li>
          <li>
            <strong className="text-slate-900">Prompt caching:</strong> applied only on the
            recommended model, assuming a {Math.round(CACHE_HIT_RATE * 100)}% cache hit rate on
            prefixes of at least {MIN_CACHE_TOKENS} tokens.
          </li>
          <li>
            <strong className="text-slate-900">Batch pricing:</strong> applied to the share of
            requests that can wait 24 hours, after caching.
          </li>
          <li>
            <strong className="text-slate-900">Routing:</strong> easy requests route to the cheapest
            small model; the task share is halved for &quot;good enough&quot; and zero for
            &quot;must stay frontier&quot;.
          </li>
          <li>
            <strong className="text-slate-900">Committed capacity:</strong> a flat{" "}
            {Math.round(METERLINE_DISCOUNT * 100)}% off list price on remaining spend.
          </li>
        </ol>
      </details>

      {showLeadCapture && <LeadCapture lines={lines} result={result} />}
    </section>
  );
}