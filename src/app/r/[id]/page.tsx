import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import type { Metadata } from "next";
import Results from "@/components/Results";
import { APP_NAME } from "@/lib/brand";
import { money } from "@/lib/format";
import type { WorkloadLine, WorkloadResult } from "@/lib/engine/types";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { data } = await supabase.from("reports").select("result").eq("id", id).single();
  if (!data) return { title: `${APP_NAME} Report` };
  const res = data.result as WorkloadResult;
  const title = `Save ${money(res.totals.annualSavings)}/year on LLM APIs — ${APP_NAME}`;
  return {
    title,
    description: `Monthly spend reduced from ${money(res.totals.currentCost)} to ${money(res.totals.optimizedCost)}.`,
    openGraph: { title, images: [`/r/${id}/opengraph-image`] },
    twitter: { card: "summary_large_image", title, images: [`/r/${id}/opengraph-image`] },
  };
}

export default async function SharedReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await supabase.from("reports").select("workload, result").eq("id", id).single();
  if (!data) notFound();

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-70">{APP_NAME} · Shared Report</p>
        <h1 className="mt-2 text-3xl font-bold">LLM Cost Optimization Breakdown</h1>
        <p className="mt-2 text-sm opacity-75">
          Personal details are stripped from public links.{" "}
        <Link href="/" className="underline font-medium">Run your own workload →</Link>
        </p>
      </header>
      <Results lines={data.workload as WorkloadLine[]} result={data.result as WorkloadResult} showLeadCapture={false} />
    </main>
  );
}