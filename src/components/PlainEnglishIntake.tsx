"use client";
import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { getModel } from "@/data/models";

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
          notes.push(`Line ${idx + 1} inferred fields: ${inferred.join(", ")}`);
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
    <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor="plain-intake" className="text-base font-bold text-slate-900">
          Describe your workload in plain English (optional)
        </label>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          AI Intake
        </span>
      </div>
      <p className="mt-1 text-xs text-slate-600">
        Example: &quot;We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, and a nightly job tagging 200k tickets.&quot;
      </p>
      <textarea
        id="plain-intake"
        rows={3}
        maxLength={1500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your LLM usage here..."
        className="mt-3 w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:outline-none"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleExtract}
          disabled={loading || !text.trim()}
          className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? "Extracting workload..." : "Fill form with AI"}
        </button>
        <span className="text-xs text-slate-500">{text.length}/1500</span>
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}