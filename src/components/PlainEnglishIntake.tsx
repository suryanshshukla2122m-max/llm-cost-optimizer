"use client";
import { useState } from "react";
import type { WorkloadLine } from "@/lib/engine/types";
import { getModel } from "@/data/models";

const SAMPLES = [
  {
    label: "Support bot + nightly job",
    text: "We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, and a nightly job tagging 200k tickets.",
  },
  {
    label: "Coding + RAG assistant",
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
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not parse description. Please fill the form below.");
        return;
      }
      const notes: string[] = [];
      const mapped: WorkloadLine[] = data.lines.map((l: Record<string, unknown>, idx: number) => {
        const validModel = getModel(String(l.modelId)) ? String(l.modelId) : "gpt-4o";
        const inferred = Array.isArray(l.inferredFields) ? l.inferredFields : [];
        if (inferred.length > 0) {
          notes.push(`Line ${idx + 1} estimated fields: ${inferred.join(", ")}`);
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
    <div className="animate-enter mb-8 rounded-2xl border border-[#E6E4DD] bg-white p-6 shadow-[0_1px_3px_rgba(28,27,24,0.04)] transition-all duration-200 hover:border-[#D4D0C5] hover:shadow-[0_6px_20px_rgba(28,27,24,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <label htmlFor="plain-intake" className="text-base font-semibold text-[#1C1B18]">
            Describe your setup in plain English
          </label>
          <p className="mt-0.5 text-xs text-[#6E6B63]">
            Optional — we will pre-fill the workload lines below so you can tweak any number.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setText(s.text)}
              className="cursor-pointer rounded-full border border-[#E2DFD7] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#4A4740] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#134E32]/40 hover:bg-[#EFF8F3] hover:text-[#134E32] active:translate-y-0"
            >
              Sample: {s.label}
            </button>
          ))}
        </div>
      </div>

      <textarea
        id="plain-intake"
        rows={2}
        maxLength={1500}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='e.g. "We run a support bot on GPT-4o, about 40k chats a month with a long system prompt, and a nightly job tagging 200k tickets."'
        className="mt-3.5 w-full rounded-xl border border-[#DCD8CE] bg-[#FAF9F6] px-4 py-3 text-sm leading-relaxed text-[#1C1B18] placeholder:text-[#969288] transition-all duration-200 hover:border-[#C2BDB0] focus:border-[#134E32] focus:bg-white focus:ring-2 focus:ring-[#134E32]/15 focus:outline-none"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleExtract}
          disabled={loading || !text.trim()}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#1C1B18] px-4 py-2 text-sm font-medium text-[#FAF9F6] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#134E32] hover:shadow-sm active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-[#1C1B18]"
        >
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Filling form...
            </>
          ) : (
            "Auto-fill workload"
          )}
        </button>
        <span className="text-xs text-[#8A867C]">{text.length} / 1500</span>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-800"
        >
          {error}
        </p>
      )}
    </div>
  );
}