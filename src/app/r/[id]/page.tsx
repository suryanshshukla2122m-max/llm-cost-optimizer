import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import Results from "@/components/Results";
import { APP_NAME } from "@/lib/brand";
import type { WorkloadLine, WorkloadResult } from "@/lib/engine/types";

export default async function SharedReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) return notFound();

  const supabase = createClient(supabaseUrl, supabaseKey);
  const { data, error } = await supabase
    .from("reports")
    .select("id, created_at, workload, result")
    .eq("id", id)
    .single();

  if (error || !data) return notFound();

  const lines = data.workload as WorkloadLine[];
  const result = data.result as WorkloadResult;

  return (
    <div className="min-h-screen bg-[#F8FAFC] bg-subtle-grid">
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 font-mono text-xs font-bold text-emerald-400">
              TT
            </div>
            <span className="text-sm font-bold text-slate-950">{APP_NAME}</span>
          </Link>
          <Link
            href="/"
            className="rounded-lg bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Audit your own stack →
          </Link>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600">
              Shared Cost Audit · Personal details stripped
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
              LLM Optimization Report
            </h1>
          </div>
          <p className="font-mono text-xs text-slate-500">
            Generated {new Date(data.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
          </p>
        </header>

        <Results lines={lines} result={result} showLeadCapture={false} />
      </main>
    </div>
  );
}