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
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    } catch {
      setError("Network error. Please use the manual form below.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mb-8 rounded-2xl border border-black/15 bg-black/[0.02] p-5 dark:border-white/20 dark:bg-white/[0.03]">
      <label htmlFor="plain-intake" className="block text-base font-semibold">
        Describe your workload in plain English (optional)
      </label>
      <p className="mt-1 text-xs opacity-75">
        Example: &quot;We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, and a nightly job tagging 200k tickets.&quot;
      </p>
      <textarea
        id="plain-intake"
        rows={3}
        maxLength={1500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your LLM usage here..."
        className="mt-3 w-full rounded-lg border border-black/15 bg-white p-3 text-sm text-black dark:border-white/20 dark:bg-neutral-900 dark:text-white"
      />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleExtract}
          disabled={loading || !text.trim()}
          className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-40 dark:bg-white dark:text-black"
        >
          {loading ? "Extracting workload..." : "Fill form with AI"}
        </button>
        <span className="text-xs opacity-60">{text.length}/1500</span>
      </div>
      {error && (
        <p role="alert" className="mt-3 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}