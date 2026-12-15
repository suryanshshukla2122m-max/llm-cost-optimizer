"use client";
import { useState } from "react";
import type { WorkloadLine, WorkloadResult } from "@/lib/engine/types";

export default function LeadCapture({
  lines,
  result,
}: {
  lines: WorkloadLine[];
  result: WorkloadResult;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("$1k - $10k/mo");
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const isLow = result.verdict === "low";
  const isHigh = result.verdict === "high";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines, email, company, role, spendBand }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Could not save report.");
      } else {
        setShareUrl(data.shareUrl);
        setMsg(email ? "Report saved and emailed! Public link below." : "Public link created!");
      }
    } catch {
      setMsg("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-10 rounded-2xl border border-black/15 bg-black/[0.03] p-6 dark:border-white/20 dark:bg-white/[0.04]">
      <h3 className="text-xl font-bold">
        {isLow
          ? "Tell me when LLM prices drop for my stack"
          : isHigh
          ? "Save report & book a Meterline optimization review"
          : "Save & share your report"}
      </h3>
      <p className="mt-1 text-sm opacity-80">
        {isLow
          ? "Enter your email to get notified when providers cut prices on your models."
          : "Get a public shareable link (email and company name are stripped from the public page)."}
      </p>

      <form onSubmit={handleSave} className="mt-4 grid gap-3 sm:grid-cols-2">
        <input
          type="email"
          required
          placeholder="Work email (e.g. alex@company.com)"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black dark:border-white/20 dark:bg-neutral-900 dark:text-white"
        />
        <input
          type="text"
          placeholder="Company name (optional)"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black dark:border-white/20 dark:bg-neutral-900 dark:text-white"
        />
        <input
          type="text"
          placeholder="Role (e.g. CTO, AI Engineer)"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black dark:border-white/20 dark:bg-neutral-900 dark:text-white"
        />
        <select
          value={spendBand}
          onChange={(e) => setSpendBand(e.target.value)}
          className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm text-black dark:border-white/20 dark:bg-neutral-900 dark:text-white"
        >
          <option value="Under $1k/mo">Monthly spend: Under $1k</option>
          <option value="$1k - $10k/mo">Monthly spend: $1k – $10k</option>
          <option value="$10k - $50k/mo">Monthly spend: $10k – $50k</option>
          <option value="$50k+/mo">Monthly spend: $50k+</option>
        </select>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading ? "Saving..." : isLow ? "Notify me on price drops" : "Email report & generate share link"}
          </button>
        </div>
      </form>

      {msg && <p className="mt-3 text-sm font-medium">{msg}</p>}
      {shareUrl && (
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg border border-black/15 bg-white p-3 text-sm dark:border-white/20 dark:bg-neutral-900">
          <span className="truncate font-mono text-xs">{shareUrl}</span>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(shareUrl)}
            className="ml-auto rounded border px-2.5 py-1 text-xs font-medium"
          >
            Copy link
          </button>
        </div>
      )}
    </div>
  );
}