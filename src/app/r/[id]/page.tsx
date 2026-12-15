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
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1B18]">
      <header className="border-b border-[#E7E5DE] bg-[#FAF9F6]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#134E32] text-sm font-bold text-[#FAF9F6]">
              T
            </div>
            <span className="font-serif text-lg font-semibold text-[#1C1B18]">{APP_NAME}</span>
          </Link>
          <Link
            href="/"
            className="rounded-xl bg-[#1C1B18] px-4 py-2 text-xs font-semibold text-[#FAF9F6] transition hover:bg-[#33312C]"
          >
            Calculate your own stack →
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded-full border border-[#E2DFD7] bg-white px-3 py-1 text-xs font-medium text-[#57544D]">
              Shared Cost Audit · Personal info stripped
            </span>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-[#1C1B18]">
              LLM Optimization Report
            </h1>
          </div>
          <p className="text-xs text-[#78746B]">
            Generated {new Date(data.created_at).toLocaleDateString("en-US", { dateStyle: "medium" })}
          </p>
        </div>

        <Results lines={lines} result={result} showLeadCapture={false} />
      </main>
    </div>
  );
}