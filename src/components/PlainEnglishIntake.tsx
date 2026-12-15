"use client";
import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { getModel } from "@/data/models";

const SAMPLE_PROMPTS = [
  {
    label: "Support bot + nightly batch",
    text: "We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, and a nightly job tagging 200k tickets.",
  },
  {
    label: "RAG assistant + code review",
    text: "We use Claude Opus 5.5 for coding help around 15k requests/month, and Gemini 4 Argon for 80k RAG Q&A queries.",
  },
];

export default function PlainEnglishIntake({
  onApply,
}: {
  onApply: (lines: WorkloadLine[], inferredNotes: string[]) => void;
}) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExtract() {
    if (!text.trim() || loading) return;
    setLoading(true);
    setError(null);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8500);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not parse description. Please fill the form manually.");
        return;
      }
      const notes: string[] = [];
      const mapped: WorkloadLine[] = data.lines.map((l: Record<string, unknown>, idx: number) => {
        const validModel = getModel(String(l.modelId)) ? String(l.modelId) : "gpt-4o";
        const inferred = Array.isArray(l.inferredFields) ? l.inferredFields : [];
        if (inferred.length > 0) {
          notes.push(`Line ${idx + 1} inferred: ${inferred.join(", ")}`);
        }
        return {
          id: crypto.randomUUID(),
          modelId: validModel,
          requestsPerMonth: Number(l.requestsPerMonth) || 10000,
          inputTokens: Number(l.inputTokens) || 1000,
          outputTokens: Number(l.outputTokens) || 300,
          task: (l.task as WorkloadLine["task"]) || "chat",
          quality: (l.quality as WorkloadLine["quality"]) || "good_enough",
          cachedPrefixShare: Number(l.cachedPrefixShare) || 0,
          batchShare: Number(l.batchShare) || 0,
        };
      });
      onApply(mapped, notes);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setError("AI request timed out. Please use the manual form below.");
      } else {
        setError("Network error. Please use the manual form below.");
      }
    } finally {
      clearTimeout(timer);
      setLoading(false);
    }
  }

  return (
    <div className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold tracking-wider text-emerald-700 uppercase">
            Quick Start · Optional
          </span>
          <label htmlFor="plain-intake" className="mt-0.5 block text-lg font-bold text-slate-950">
            Describe your workload in plain English
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => setText(sample.text)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900"
            >
              Try: {sample.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        id="plain-intake"
        rows={3}
        maxLength={1500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='e.g. "We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, and a nightly job tagging 200k tickets."'
        className="mt-4 w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 transition focus:border-slate-900 focus:bg-white focus:ring-2 focus:ring-slate-900/10 focus:outline-none"
      />

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleExtract}
            disabled={loading || !text.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {loading ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Parsing workload...
              </>
            ) : (
              "Fill form from text"
            )}
          </button>
          <span className="text-xs text-slate-500">
            Extracts models &amp; traffic into the form below
          </span>
        </div>
        <span className="font-mono text-xs text-slate-400">{text.length}/1500</span>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}