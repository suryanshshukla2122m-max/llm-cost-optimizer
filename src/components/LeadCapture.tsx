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
    "w-full rounded-xl border border-[#DCD8CE] bg-[#FAF9F6] px-3.5 py-2.5 text-sm text-[#1C1B18] placeholder:text-[#969288] transition-all duration-200 hover:border-[#B9B3A5] focus:border-[#134E32] focus:bg-white focus:ring-2 focus:ring-[#134E32]/15 focus:outline-none";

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
            ? "Report saved and emailed! Your shareable link is below."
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
    <div
      id="share-report"
      className="mt-10 rounded-2xl border border-[#E6E4DD] bg-white p-6 transition-colors duration-200 hover:border-[#D4D0C5] sm:p-8"
    >
      <div className="max-w-2xl">
        <h3 className="font-serif text-2xl font-semibold text-[#1C1B18]">
          {isLow
            ? "Tell me when LLM prices drop for my stack"
            : isHigh
            ? "Save report & book a Meterline optimization review"
            : "Save & share your report"}
        </h3>
        <p className="mt-1 text-sm text-[#57544D]">
          {isLow
            ? "Leave your email and we will notify you when providers lower list rates for your models."
            : "Get a clean public link for your team. Email and company name are automatically stripped from the shared page."}
        </p>
      </div>

      <form onSubmit={handleSave} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4A4740]">Work email *</label>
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
          <label className="mb-1 block text-xs font-medium text-[#4A4740]">Company</label>
          <input
            type="text"
            placeholder="Optional"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4A4740]">Role</label>
          <input
            type="text"
            placeholder="e.g. CTO, AI Engineer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputStyle}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#4A4740]">Monthly spend</label>
          <select
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
            className={`${inputStyle} cursor-pointer`}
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
            className="cursor-pointer rounded-xl bg-[#134E32] px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#196642] hover:shadow-md active:translate-y-0 active:scale-[0.98] disabled:opacity-50"
          >
            {loading
              ? "Saving report..."
              : isLow
              ? "Notify me on price drops"
              : "Email report & generate share link"}
          </button>
        </div>
      </form>

      {msg && <p className="mt-4 text-sm font-medium text-[#134E32]">{msg}</p>}

      {shareUrl && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-4 py-3 transition-colors hover:border-[#134E32]/40">
          <a
            href={shareUrl}
            target="_blank"
            rel="noreferrer"
            className="truncate text-xs font-medium text-[#1C1B18] underline transition-colors hover:text-[#134E32]"
          >
            {shareUrl}
          </a>
          <button
            type="button"
            onClick={copyLink}
            className="shrink-0 cursor-pointer rounded-lg border border-[#DCD8CE] bg-white px-3 py-1.5 text-xs font-semibold text-[#3F3D37] transition-all duration-200 hover:border-[#134E32] hover:bg-[#134E32] hover:text-white active:scale-[0.97]"
          >
            {copied ? "Copied ✓" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}