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
const field =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-2xs transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none";
const monoField =
  "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-sm text-slate-900 tabular-nums shadow-2xs transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none";
const secondaryButton =
  "rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40";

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
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-slate-700">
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
          className={suffix ? `${monoField} pr-9` : monoField}
        />
        {suffix ? (
          <span className="pointer-events-none absolute right-3.5 font-mono text-xs font-semibold text-slate-400">
            {suffix}
          </span>
        ) : null}
      </div>
      {hint ? <p className="mt-1.5 text-[11px] leading-normal text-slate-500">{hint}</p> : null}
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

  return (
    <div>
      <PlainEnglishIntake
        onApply={(newLines, notes) => {
          setLines(newLines);
          setInferredNotes(notes);
        }}
      />

      {inferredNotes.length > 0 && (
        <div className="mb-8 rounded-2xl border border-amber-300 bg-amber-50/90 p-4 text-sm text-amber-950 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold">AI-estimated fields — please verify these defaults:</p>
            <button
              type="button"
              onClick={() => setInferredNotes([])}
              className="text-xs font-semibold text-amber-800 underline hover:text-amber-950"
            >
              Dismiss
            </button>
          </div>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-5 font-mono text-xs text-amber-900">
            {inferredNotes.map((n, idx) => (
              <li key={idx}>{n}</li>
            ))}
          </ul>
        </div>
      )}

      <section aria-labelledby="workload-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
              Step 1 · Traffic &amp; Models
            </span>
            <h2 id="workload-heading" className="text-2xl font-extrabold tracking-tight text-slate-950">
              Your workload
            </h2>
          </div>
          <button
            type="button"
            className={secondaryButton}
            onClick={() => {
              setLines(EXAMPLE_LINES);
              setInferredNotes([]);
            }}
          >
            Load 2-line sample workload
          </button>
        </div>

        <div className="space-y-5">
          {lines.map((line, i) => {
            const lineRes = result.lines[i];
            return (
              <fieldset
                key={line.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-slate-300 sm:p-7"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-slate-900 font-mono text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <legend className="text-sm font-bold text-slate-900">
                      {TASK_LABELS[line.task]}
                    </legend>
                    {lineRes && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 tabular-nums">
                        Baseline: {money(lineRes.currentCost)}/mo
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    className="rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:pointer-events-none disabled:opacity-30"
                    disabled={lines.length === 1}
                    onClick={() => remove(line.id)}
                    aria-label={`Remove line ${i + 1}`}
                  >
                    Remove line
                  </button>
                </div>

                {/* Row 1: Model, Task, Quality */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor={`${line.id}-model`}
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Model you use today
                    </label>
                    <select
                      id={`${line.id}-model`}
                      className={field}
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
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Task type
                    </label>
                    <select
                      id={`${line.id}-task`}
                      className={field}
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
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Quality requirement
                    </label>
                    <select
                      id={`${line.id}-quality`}
                      className={field}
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

                {/* Row 2: Volume & Tokens */}
                <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3 lg:grid-cols-5">
                  <NumberField
                    id={`${line.id}-requests`}
                    label="Requests / month"
                    value={line.requestsPerMonth}
                    max={10_000_000_000}
                    onChange={(v) => update(line.id, { requestsPerMonth: v })}
                  />
                  <NumberField
                    id={`${line.id}-input`}
                    label="Avg input tokens"
                    value={line.inputTokens}
                    max={2_000_000}
                    hint="~750 words = 1,000 tokens"
                    onChange={(v) => update(line.id, { inputTokens: v })}
                  />
                  <NumberField
                    id={`${line.id}-output`}
                    label="Avg output tokens"
                    value={line.outputTokens}
                    max={1_000_000}
                    onChange={(v) => update(line.id, { outputTokens: v })}
                  />
                  <NumberField
                    id={`${line.id}-prefix`}
                    label="Repeated prefix"
                    value={Math.round(line.cachedPrefixShare * 100)}
                    max={100}
                    suffix="%"
                    hint="Shared system prompt"
                    onChange={(v) => update(line.id, { cachedPrefixShare: v / 100 })}
                  />
                  <NumberField
                    id={`${line.id}-batch`}
                    label="Can wait 24h (batch)"
                    value={Math.round(line.batchShare * 100)}
                    max={100}
                    suffix="%"
                    hint="Async / nightly jobs"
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
            className={secondaryButton}
            onClick={add}
            disabled={lines.length >= 10}
          >
            + Add another workload line
          </button>
          <p className="text-xs text-slate-500">
            Auto-saved locally in your browser · Up to 10 lines
          </p>
        </div>
      </section>

      <Results lines={lines} result={result} />
    </div>
  );
}