"use client";
import { useEffect, useState } from "react";
import { MODELS } from "@/data/models";
import { analyseWorkload } from "@/lib/engine";
import type { Quality, TaskType, WorkloadLine } from "@/lib/engine/types";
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
  "w-full rounded-md border border-black/15 bg-white px-3 py-2 text-sm text-black dark:border-white/20 dark:bg-neutral-900 dark:text-white";
const button =
  "rounded-md border border-black/15 px-3 py-2 text-sm font-medium hover:bg-black/5 disabled:opacity-40 dark:border-white/20 dark:hover:bg-white/10";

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
      <label htmlFor={id} className="mb-1 block text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          min={0}
          max={max}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value), 0, max))}
          className={field}
        />
        {suffix ? <span className="text-sm opacity-70">{suffix}</span> : null}
      </div>
      {hint ? <p className="mt-1 text-xs opacity-70">{hint}</p> : null}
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
        <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <p className="font-semibold">Review AI-estimated values before relying on the report:</p>
          <ul className="mt-1 list-disc pl-5 text-xs opacity-90">
            {inferredNotes.map((n, idx) => (
              <li key={idx}>{n}</li>
            ))}
          </ul>
        </div>
      )}

      <section aria-labelledby="workload-heading">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="workload-heading" className="text-2xl font-semibold">
            Your workload
          </h2>
          <button
            type="button"
            className={button}
            onClick={() => {
              setLines(EXAMPLE_LINES);
              setInferredNotes([]);
            }}
          >
            Load an example
          </button>
        </div>

        <div className="space-y-4">
          {lines.map((line, i) => (
            <fieldset
              key={line.id}
              className="rounded-xl border border-black/10 p-4 dark:border-white/15"
            >
              <legend className="px-2 text-sm font-semibold">Line {i + 1}</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label htmlFor={`${line.id}-model`} className="mb-1 block text-sm font-medium">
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
                  <label htmlFor={`${line.id}-task`} className="mb-1 block text-sm font-medium">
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
                  <label htmlFor={`${line.id}-quality`} className="mb-1 block text-sm font-medium">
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

                <NumberField
                  id={`${line.id}-requests`}
                  label="Requests per month"
                  value={line.requestsPerMonth}
                  max={10_000_000_000}
                  onChange={(v) => update(line.id, { requestsPerMonth: v })}
                />
                <NumberField
                  id={`${line.id}-input`}
                  label="Avg input tokens per request"
                  value={line.inputTokens}
                  max={2_000_000}
                  hint="About 750 words is 1,000 tokens."
                  onChange={(v) => update(line.id, { inputTokens: v })}
                />
                <NumberField
                  id={`${line.id}-output`}
                  label="Avg output tokens per request"
                  value={line.outputTokens}
                  max={1_000_000}
                  onChange={(v) => update(line.id, { outputTokens: v })}
                />
                <NumberField
                  id={`${line.id}-prefix`}
                  label="Repeated prefix share"
                  value={Math.round(line.cachedPrefixShare * 100)}
                  max={100}
                  suffix="%"
                  hint="System prompt or shared context sent every time."
                  onChange={(v) => update(line.id, { cachedPrefixShare: v / 100 })}
                />
                <NumberField
                  id={`${line.id}-batch`}
                  label="Requests that can wait 24h"
                  value={Math.round(line.batchShare * 100)}
                  max={100}
                  suffix="%"
                  hint="Nightly jobs and backfills can use batch pricing."
                  onChange={(v) => update(line.id, { batchShare: v / 100 })}
                />
              </div>

              <div className="mt-4 text-right">
                <button
                  type="button"
                  className={button}
                  disabled={lines.length === 1}
                  onClick={() => remove(line.id)}
                  aria-label={`Remove line ${i + 1}`}
                >
                  Remove line
                </button>
              </div>
            </fieldset>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" className={button} onClick={add} disabled={lines.length >= 10}>
            Add another line
          </button>
          <p className="text-xs opacity-70">Your inputs are saved in this browser only.</p>
        </div>
      </section>

      <Results lines={lines} result={result} />
    </div>
  );
}