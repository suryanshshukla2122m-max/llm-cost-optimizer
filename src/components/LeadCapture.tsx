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
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const isLow = result.verdict === "low";
  const isHigh = result.verdict === "high";
  const inputStyle =
    "w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none";

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setCopied(false);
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
        setMsg(
          email
            ? "Report saved and emailed! Shareable link ready below."
            : "Public link created!"
        );
      }
    } catch {
      setMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function copyLink() {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  return (
    <div className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="max-w-2xl">
        <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          Export &amp; Share
        </span>
        <h3 className="mt-1 text-xl font-extrabold text-slate-950">
          {isLow
            ? "Get notified when LLM prices drop for your stack"
            : isHigh
            ? "Save report & get a Meterline optimization review"
            : "Save & share your cost audit"}
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          {isLow
            ? "Leave your email and we will alert you when providers cut list prices on your models."
            : "Generate a clean public link for your team or CFO. Your email and company name are automatically stripped from the public URL."}
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Work email *</label>
          <input
            type="email"
            required
            placeholder="alex@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Company</label>
          <input
            type="text"
            placeholder="Optional"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Role</label>
          <input
            type="text"
            placeholder="e.g. CTO, AI Lead"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Monthly LLM spend</label>
          <select
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
            className={inputStyle}
          >
            <option value="Under $1k/mo">Under $1k / mo</option>
            <option value="$1k - $10k/mo">$1k – $10k / mo</option>
            <option value="$10k - $50k/mo">$10k – $50k / mo</option>
            <option value="$50k+/mo">$50k+ / mo</option>
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-4">
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {loading
              ? "Generating report..."
              : isLow
              ? "Notify me on price drops"
              : "Email report & generate share link"}
          </button>
        </div>
      </form>

      {msg && (
        <p className="mt-4 text-sm font-semibold text-emerald-700">{msg}</p>
      )}

      {shareUrl && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="truncate font-mono text-xs font-medium text-slate-800 underline hover:text-emerald-700"
          >
            {shareUrl}
          </a>
          <button
            type="button"
            onClick={copyLink}
            className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100"
          >
            {copied ? "Copied ✓" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}