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
  ["downgrade", "Model tier right-sizing", "Cheapest model meeting your task & quality floor"],
  ["caching", "Prompt caching", "90% cache hit rate assumed on prefixes >= 1,024 tokens"],
  ["batch", "Batch API window", "50% off async requests that can wait 24 hours"],
  ["routing", "Easy-traffic routing", "Sending simple requests to a small model"],
  ["committed", "Meterline committed capacity (20%)", "Flat 20% volume discount on remaining spend"],
];

function Notice({
  title,
  tone = "neutral",
  children,
}: {
  title: string;
  tone?: "green" | "neutral";
  children: React.ReactNode;
}) {
  const styles =
    tone === "green"
      ? "border-[#B9DEC9] bg-[#EFF8F3] text-[#113D27] hover:border-[#8EC7A7]"
      : "border-[#E6E4DD] bg-white text-[#1C1B18] hover:border-[#CFCBC0]";
  return (
    <div className={`rounded-2xl border p-5 transition-colors duration-200 ${styles}`}>
      <h3 className="text-sm font-semibold">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed opacity-90">{children}</p>
    </div>
  );
}

function Verdict({ result }: { result: WorkloadResult }) {
  const { verdict, alreadyEfficient, totals } = result;
  if (verdict === "low") {
    return (
      <Notice title="Honest take: your current setup is already lean">
        Estimated savings are under $50/month, so we will not invent artificial reductions. Your
        current model choices fit this traffic well.
      </Notice>
    );
  }
  if (alreadyEfficient) {
    return (
      <Notice title="Your model choices are already efficient">
        Nearly all remaining savings ({money(totals.byLever.committed)}/month) come from
        Meterline&apos;s 20% committed-capacity rate rather than switching models.
      </Notice>
    );
  }
  if (verdict === "high") {
    return (
      <Notice tone="green" title="Strong savings opportunity — worth a Meterline review">
        Switching models and enabling caching/routing can save roughly{" "}
        <strong>{money(totals.monthlySavings)}/month</strong> ({money(totals.annualSavings)}/year)
        without lowering your quality floor.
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
    <section
      aria-labelledby="results-heading"
      className="mt-16 space-y-8 border-t border-[#E7E5DE] pt-12"
    >
      <div>
        <p className="text-xs font-semibold tracking-widest text-[#134E32] uppercase">
          Detailed Audit
        </p>
        <h2
          id="results-heading"
          className="mt-1 font-serif text-2xl font-semibold text-[#1C1B18] sm:text-3xl"
        >
          Line-by-line optimization plan
        </h2>
      </div>

      {/* 3 Clean Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCBC0] hover:shadow-[0_8px_20px_rgba(28,27,24,0.05)]">
          <p className="text-xs font-medium text-[#6E6B63]">Current monthly spend</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#1C1B18] tabular-nums">
            {money(totals.currentCost)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCBC0] hover:shadow-[0_8px_20px_rgba(28,27,24,0.05)]">
          <p className="text-xs font-medium text-[#6E6B63]">Optimised monthly spend</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#1C1B18] tabular-nums">
            {money(totals.optimizedCost)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#B9DEC9] bg-[#EFF8F3] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#134E32]/40 hover:bg-[#E4F4EB] hover:shadow-[0_8px_20px_rgba(19,78,50,0.08)]">
          <p className="text-xs font-semibold text-[#134E32]">Potential annual savings</p>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#0F4229] tabular-nums">
            {money(totals.annualSavings)}
          </p>
        </div>
      </div>

      <Verdict result={result} />

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#E6E4DD] bg-white transition-colors duration-200 hover:border-[#D4D0C5]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">
              Current model, recommended change and monthly saving for each workload line
            </caption>
            <thead>
              <tr className="border-b border-[#ECEAE3] bg-[#F7F6F2] text-xs font-semibold text-[#57544D]">
                <th scope="col" className="px-6 py-3.5">Workload line</th>
                <th scope="col" className="px-4 py-3.5">Today</th>
                <th scope="col" className="px-4 py-3.5">Recommended switch</th>
                <th scope="col" className="px-6 py-3.5 text-right">Monthly saving</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EEE8]">
              {result.lines.map((r, i) => (
                <tr
                  key={r.lineId}
                  className="align-top transition-colors duration-150 hover:bg-[#FAF9F6]"
                >
                  <th scope="row" className="px-6 py-4 font-semibold text-[#1C1B18]">
                    {i + 1}. {TASK_LABELS[lines[i].task]}
                  </th>
                  <td className="px-4 py-4">
                    <p className="font-medium text-[#1C1B18]">{r.current.name}</p>
                    <p className="text-xs text-[#6E6B63] tabular-nums">
                      {money(r.currentCost)} / month
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#134E32]">{r.recommended.name}</p>
                    <p className="mt-0.5 text-[#57544D]">{r.reason}</p>
                    {r.routingModel ? (
                      <p className="mt-1 text-xs font-medium text-[#3F3D37]">
                        + Route {Math.round(r.routedShare * 100)}% of easy requests to{" "}
                        {r.routingModel.name}.
                      </p>
                    ) : null}
                    {r.qualityWarning ? (
                      <p className="mt-1 text-xs font-medium text-[#8C5A08]">
                        Note: your current model sits below the quality floor you picked.
                      </p>
                    ) : null}
                  </td>
                  <td className="px-6 py-4 text-right text-base font-semibold text-[#134E32] tabular-nums">
                    {money(r.currentCost - r.optimizedCost)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top 3 Model Alternatives */}
      <div>
        <h3 className="mb-4 font-serif text-xl font-semibold text-[#1C1B18]">
          Top model options per line
        </h3>
        <div className="space-y-6">
          {result.lines.map((r, i) => (
            <div key={r.lineId}>
              <h4 className="mb-2.5 text-xs font-semibold tracking-wide text-[#6E6B63] uppercase">
                Line {i + 1} — {TASK_LABELS[lines[i].task]}
              </h4>
              <ul className="grid gap-4 sm:grid-cols-3">
                {r.options.map((o, idx) => (
                  <li
                    key={o.model.id}
                    className={`rounded-2xl border p-5 text-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(28,27,24,0.06)] ${
                      idx === 0
                        ? "border-[#134E32]/40 bg-white shadow-[0_2px_8px_rgba(19,78,50,0.06)] hover:border-[#134E32]"
                        : "border-[#E6E4DD] bg-white hover:border-[#C2BDB0]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#1C1B18]">{o.model.name}</p>
                        <p className="text-xs text-[#6E6B63]">
                          {o.model.provider} · {TIER_LABEL[o.model.tier]}
                        </p>
                      </div>
                      {idx === 0 && (
                        <span className="rounded-full bg-[#E5F3EB] px-2.5 py-0.5 text-[11px] font-semibold text-[#134E32]">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="mt-3.5 font-serif text-2xl font-semibold text-[#1C1B18] tabular-nums">
                      {money(o.monthlyCost)}
                      <span className="font-sans text-xs font-normal text-[#6E6B63]"> / month</span>
                    </p>
                    <p className="mt-2.5 border-t border-[#F0EEE8] pt-2.5 text-xs leading-relaxed text-[#57544D]">
                      {o.tradeoff}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Savings Levers */}
      <div className="rounded-2xl border border-[#E6E4DD] bg-white p-6 transition-colors duration-200 hover:border-[#D4D0C5]">
        <h3 className="mb-4 font-serif text-xl font-semibold text-[#1C1B18]">
          Where the savings come from
        </h3>
        <ul className="space-y-4">
          {LEVERS.map(([key, label, desc]) => {
            const val = totals.byLever[key];
            const widthPct = val > 0 ? Math.max((val / maxLever) * 100, 2) : 0;
            return (
              <li
                key={key}
                className="group/lever rounded-xl p-2 -mx-2 transition-colors duration-150 hover:bg-[#FAF9F6]"
              >
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <div>
                    <span className="font-medium text-[#1C1B18] transition-colors group-hover/lever:text-[#134E32]">
                      {label}
                    </span>
                    <span className="ml-2 hidden text-xs text-[#78746B] sm:inline">{desc}</span>
                  </div>
                  <span className="font-semibold text-[#1C1B18] tabular-nums">
                    {money(val)} / month
                  </span>
                </div>
                <div aria-hidden="true" className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F0EEE8]">
                  <div
                    className="h-2 rounded-full bg-[#134E32] transition-all duration-500 ease-out group-hover/lever:bg-[#1A6B45]"
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Methodology */}
      <details className="group rounded-2xl border border-[#E6E4DD] bg-white p-5 text-sm transition-colors duration-200 hover:border-[#CFCBC0]">
        <summary className="cursor-pointer font-semibold text-[#1C1B18] transition-colors group-hover:text-[#134E32]">
          How we calculate this
        </summary>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[#57544D]">
          <li>
            <strong className="text-[#1C1B18]">Model downgrade first:</strong> the model you move to
            determines which cache and batch discounts apply.
          </li>
          <li>
            <strong className="text-[#1C1B18]">Prompt caching:</strong> applied only on the
            recommended model, assuming a {Math.round(CACHE_HIT_RATE * 100)}% hit rate on prefixes
            of at least {MIN_CACHE_TOKENS} tokens.
          </li>
          <li>
            <strong className="text-[#1C1B18]">Batch pricing:</strong> applied to the share of
            requests that can wait 24 hours, after caching.
          </li>
          <li>
            <strong className="text-[#1C1B18]">Routing:</strong> easy requests route to the cheapest
            small model; the share is halved for &quot;good enough&quot; and zero for &quot;must
            stay frontier&quot;.
          </li>
          <li>
            <strong className="text-[#1C1B18]">Committed capacity:</strong> a flat{" "}
            {Math.round(METERLINE_DISCOUNT * 100)}% off list price on remaining spend.
          </li>
        </ol>
      </details>

      {showLeadCapture && <LeadCapture lines={lines} result={result} />}
    </section>
  );
}