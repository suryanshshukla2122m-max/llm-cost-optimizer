"use client";
import { useEffect, useState } from "react";
import { MODELS } from "@/data/models";
import { analyseWorkload } from "@/lib/engine";
import type { Quality, TaskType, WorkloadLine } from "@/lib/engine/types";
import { money } from "@/lib/format";
import {
  DEFAULT_LINES,
  EXAMPLE_LINES,
  QUALITIES,
  QUALITY_LABELS,
  STORAGE_KEY,
  TASKS,
  TASK_LABELS,
  newLine,
  workloadSchema,
} from "@/lib/workload";
import PlainEnglishIntake from "./PlainEnglishIntake";
import Results from "./Results";

const PROVIDERS = Array.from(new Set(MODELS.map((m) => m.provider)));
const inputClass =
  "w-full rounded-xl border border-[#DCD8CE] bg-white px-3.5 py-2.5 text-sm text-[#1C1B18] transition-all duration-200 hover:border-[#B9B3A5] focus:border-[#134E32] focus:ring-2 focus:ring-[#134E32]/15 focus:outline-none";
const secondaryBtn =
  "cursor-pointer rounded-xl border border-[#DCD8CE] bg-white px-3.5 py-2 text-xs font-semibold text-[#3F3D37] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#134E32]/50 hover:bg-[#EFF8F3] hover:text-[#134E32] active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40";

function clamp(n: number, min: number, max: number): number {
  return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : min;
}

function loadLines(): WorkloadLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = workloadSchema.safeParse(JSON.parse(raw));
      if (parsed.success) return parsed.data;
    }
  } catch {}
  return DEFAULT_LINES;
}

function NumberField({
  id,
  label,
  value,
  max,
  suffix,
  hint,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  max: number;
  suffix?: string;
  hint?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="group">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium text-[#4A4740] transition-colors group-hover:text-[#1C1B18]"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), 0, max))}
          className={suffix ? `${inputClass} pr-8 tabular-nums` : `${inputClass} tabular-nums`}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3 text-xs font-medium text-[#8A867C]">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1 text-[11px] text-[#78746B]">{hint}</p> : null}
    </div>
  );
}

export default function Calculator() {
  const [lines, setLines] = useState<WorkloadLine[]>(loadLines);
  const [inferredNotes, setInferredNotes] = useState<string[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  const remove = (id: string) =>
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  const add = () => setLines((prev) => (prev.length < 10 ? [...prev, newLine()] : prev));

  const result = analyseWorkload(lines, MODELS);
  const { totals } = result;
  const pctSaved =
    totals.currentCost > 0
      ? Math.round((totals.monthlySavings / totals.currentCost) * 100)
      : 0;

  return (
    <div>
      {/* Two-Column Interactive Workspace */}
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Plain-English Intake + Workload Lines */}
        <div className="lg:col-span-8">
          <PlainEnglishIntake
            onApply={(newLines, notes) => {
              setLines(newLines);
              setInferredNotes(notes);
            }}
          />

          {inferredNotes.length > 0 && (
            <div className="animate-enter mb-6 rounded-2xl border border-[#E5C98B] bg-[#FDF8EC] p-4 text-xs text-[#614712] transition-all duration-200 hover:border-[#D4B063]">
              <div className="flex items-center justify-between gap-2">
                <p className="font-semibold">
                  Please check these AI-estimated defaults before sharing:
                </p>
                <button
                  type="button"
                  onClick={() => setInferredNotes([])}
                  className="cursor-pointer font-semibold underline transition-colors hover:text-[#1C1B18]"
                >
                  Dismiss
                </button>
              </div>
              <ul className="mt-1.5 list-disc space-y-0.5 pl-4">
                {inferredNotes.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>
          )}

          <section aria-labelledby="workload-heading" className="animate-enter-delay">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 id="workload-heading" className="font-serif text-2xl font-semibold text-[#1C1B18]">
                  Your workload
                </h2>
                <p className="text-xs text-[#6E6B63]">
                  Add separate lines for each distinct feature or background job.
                </p>
              </div>
              <button
                type="button"
                className={secondaryBtn}
                onClick={() => {
                  setLines(EXAMPLE_LINES);
                  setInferredNotes([]);
                }}
              >
                Load 2-line example
              </button>
            </div>

            <div className="space-y-4">
              {lines.map((line, i) => {
                const lineRes = result.lines[i];
                return (
                  <fieldset
                    key={line.id}
                    className="group/card rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-[0_1px_3px_rgba(28,27,24,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#CFCBC0] hover:shadow-[0_8px_24px_rgba(28,27,24,0.06)]"
                  >
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EEE8] pb-3.5">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F2EFE9] text-xs font-bold text-[#3F3D37] transition-colors duration-200 group-hover/card:bg-[#134E32] group-hover/card:text-white">
                          {i + 1}
                        </span>
                        <legend className="text-sm font-semibold text-[#1C1B18]">
                          {TASK_LABELS[line.task]}
                        </legend>
                        {lineRes && (
                          <span className="rounded-full bg-[#F5F3EE] px-2.5 py-0.5 text-xs font-medium text-[#57544D] tabular-nums transition-colors duration-200 group-hover/card:bg-[#EFF8F3] group-hover/card:text-[#134E32]">
                            Currently {money(lineRes.currentCost)}/mo
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-[#8A867C] transition-all duration-200 hover:bg-red-50 hover:text-red-700 disabled:pointer-events-none disabled:opacity-30"
                        disabled={lines.length === 1}
                        onClick={() => remove(line.id)}
                        aria-label={`Remove line ${i + 1}`}
                      >
                        Remove
                      </button>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label
                          htmlFor={`${line.id}-model`}
                          className="mb-1.5 block text-xs font-medium text-[#4A4740]"
                        >
                          Current model
                        </label>
                        <select
                          id={`${line.id}-model`}
                          className={`${inputClass} cursor-pointer`}
                          value={line.modelId}
                          onChange={(e) => update(line.id, { modelId: e.target.value })}
                        >
                          {PROVIDERS.map((p) => (
                            <optgroup key={p} label={p}>
                              {MODELS.filter((m) => m.provider === p).map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`${line.id}-task`}
                          className="mb-1.5 block text-xs font-medium text-[#4A4740]"
                        >
                          Task type
                        </label>
                        <select
                          id={`${line.id}-task`}
                          className={`${inputClass} cursor-pointer`}
                          value={line.task}
                          onChange={(e) => update(line.id, { task: e.target.value as TaskType })}
                        >
                          {TASKS.map((t) => (
                            <option key={t} value={t}>
                              {TASK_LABELS[t]}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor={`${line.id}-quality`}
                          className="mb-1.5 block text-xs font-medium text-[#4A4740]"
                        >
                          Quality floor
                        </label>
                        <select
                          id={`${line.id}-quality`}
                          className={`${inputClass} cursor-pointer`}
                          value={line.quality}
                          onChange={(e) => update(line.id, { quality: e.target.value as Quality })}
                        >
                          {QUALITIES.map((q) => (
                            <option key={q} value={q}>
                              {QUALITY_LABELS[q]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 border-t border-[#F0EEE8] pt-4 sm:grid-cols-3 lg:grid-cols-5">
                      <NumberField
                        id={`${line.id}-requests`}
                        label="Requests / mo"
                        value={line.requestsPerMonth}
                        max={10_000_000_000}
                        onChange={(v) => update(line.id, { requestsPerMonth: v })}
                      />
                      <NumberField
                        id={`${line.id}-input`}
                        label="Input tokens"
                        value={line.inputTokens}
                        max={2_000_000}
                        hint="750 words ≈ 1k"
                        onChange={(v) => update(line.id, { inputTokens: v })}
                      />
                      <NumberField
                        id={`${line.id}-output`}
                        label="Output tokens"
                        value={line.outputTokens}
                        max={1_000_000}
                        onChange={(v) => update(line.id, { outputTokens: v })}
                      />
                      <NumberField
                        id={`${line.id}-prefix`}
                        label="Shared prefix"
                        value={Math.round(line.cachedPrefixShare * 100)}
                        max={100}
                        suffix="%"
                        hint="System prompt"
                        onChange={(v) => update(line.id, { cachedPrefixShare: v / 100 })}
                      />
                      <NumberField
                        id={`${line.id}-batch`}
                        label="24h batchable"
                        value={Math.round(line.batchShare * 100)}
                        max={100}
                        suffix="%"
                        hint="Async jobs"
                        onChange={(v) => update(line.id, { batchShare: v / 100 })}
                      />
                    </div>
                  </fieldset>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                className={secondaryBtn}
                onClick={add}
                disabled={lines.length >= 10}
              >
                + Add workload line
              </button>
              <span className="text-xs text-[#8A867C]">
                Saved automatically in your browser
              </span>
            </div>
          </section>
        </div>

        {/* Right Column: Sticky Live Summary Card */}
        <aside className="animate-enter-delay lg:sticky lg:top-20 lg:col-span-4">
          <div className="rounded-2xl border border-[#134E32]/20 bg-[#134E32] p-6 text-[#FAF9F6] shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#10422A] hover:shadow-[0_12px_30px_rgba(19,78,50,0.2)]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-[#A3D9BE] uppercase">
                Projected Annual Savings
              </span>
              {pctSaved > 0 && (
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white transition-transform duration-200 hover:scale-105">
                  -{pctSaved}%
                </span>
              )}
            </div>

            <p className="mt-3 font-serif text-4xl font-semibold tracking-tight tabular-nums transition-all duration-200 sm:text-5xl">
              {money(totals.annualSavings)}
            </p>
            <p className="mt-1 text-xs text-[#CBEAD9]">
              {money(totals.monthlySavings)} saved every month
            </p>

            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5">
              <div className="rounded-xl p-2 transition-colors duration-200 hover:bg-white/5">
                <p className="text-[11px] text-[#A3D9BE]">Current monthly</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">
                  {money(totals.currentCost)}
                </p>
              </div>
              <div className="rounded-xl p-2 transition-colors duration-200 hover:bg-white/5">
                <p className="text-[11px] text-[#A3D9BE]">Optimised monthly</p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums">
                  {money(totals.optimizedCost)}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <a
                href="#results-heading"
                className="block w-full rounded-xl bg-[#FAF9F6] py-2.5 text-center text-sm font-semibold text-[#134E32] transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-sm active:translate-y-0"
              >
                See full breakdown ↓
              </a>
              <a
                href="#share-report"
                className="block w-full rounded-xl border border-white/25 py-2 text-center text-xs font-medium text-white transition-all duration-200 hover:border-white/50 hover:bg-white/10"
              >
                Save or share report
              </a>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-[#E6E4DD] bg-white p-5 text-xs text-[#57544D] transition-all duration-200 hover:border-[#D4D0C5]">
            <p className="font-semibold text-[#1C1B18]">Why this number is conservative</p>
            <p className="mt-1.5 leading-relaxed">
              Caching and batch discounts are calculated <em>after</em> switching to your
              recommended model, so savings are never stacked or double-counted.
            </p>
          </div>
        </aside>
      </div>

      {/* Detailed Report Below */}
      <Results lines={lines} result={result} />
    </div>
  );
}