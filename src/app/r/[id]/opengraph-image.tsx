import { ImageResponse } from "next/og";
import { createClient } from "@supabase/supabase-js";
import { money } from "@/lib/format";
import type { WorkloadResult } from "@/lib/engine/types";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await supabase.from("reports").select("result").eq("id", id).single();
  const res = data?.result as WorkloadResult | undefined;
  const annual = res ? money(res.totals.annualSavings) : "$0";
  const current = res ? money(res.totals.currentCost) : "$0";
  const optimized = res ? money(res.totals.optimizedCost) : "$0";

  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0a0a0a",
          color: "#ffffff",
          padding: "64px",
        }}
      >
        <div style={{ fontSize: 28, color: "#10b981", fontWeight: 700 }}>TOKENTRIM · BY METERLINE</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 32, opacity: 0.8 }}>Potential Annual LLM Savings</div>
          <div style={{ fontSize: 112, fontWeight: 800, color: "#10b981", marginTop: 8 }}>{annual}/yr</div>
        </div>
        <div style={{ fontSize: 28, opacity: 0.85 }}>
          Current: {current}/mo → Optimized: {optimized}/mo
        </div>
      </div>
    ),
    { ...size }
  );
}