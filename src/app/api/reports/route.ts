import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { workloadSchema } from "@/lib/workload";
import { analyseWorkload } from "@/lib/engine";
import { MODELS } from "@/data/models";
import { money } from "@/lib/format";

export async function POST(req: Request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return NextResponse.json(
        { error: "Server missing Supabase URL or Anon Key in environment variables." },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const body = await req.json();
    const parsedLines = workloadSchema.safeParse(body.lines);

    if (!parsedLines.success) {
      return NextResponse.json({ error: "Invalid workload data." }, { status: 400 });
    }

    const email = typeof body.email === "string" ? body.email.trim() : null;
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const result = analyseWorkload(parsedLines.data, MODELS);

    const { data, error } = await supabase
      .from("reports")
      .insert({
        workload: parsedLines.data,
        result,
        email: email || null,
        company: body.company || null,
        role: body.role || null,
        spend_band: body.spendBand || null,
      })
      .select("id")
      .single();

    if (error || !data) {
      console.error("SUPABASE_INSERT_ERROR:", error);
      return NextResponse.json(
        { error: `Failed to save report: ${error?.message || "Unknown DB error"}` },
        { status: 500 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://llm-cost-optimizer-gamma.vercel.app";
    const shareUrl = `${baseUrl}/r/${data.id}`;

    if (email && process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails
        .send({
          from: "TokenTrim <onboarding@resend.dev>",
          to: email,
          subject: `Your LLM Cost Report: Save ${money(result.totals.annualSavings)}/year`,
          html: `<p>Here is your shareable LLM optimization report:</p>
                 <p><a href="${shareUrl}">${shareUrl}</a></p>
                 <p>Current spend: ${money(result.totals.currentCost)}/mo → Optimized: ${money(result.totals.optimizedCost)}/mo.</p>`,
        })
        .catch((e) => console.error("RESEND_ERROR:", e));
    }

    return NextResponse.json({ id: data.id, shareUrl });
  } catch (err) {
    console.error("REPORTS_ROUTE_ERROR:", err);
    const msg = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: `Server error: ${msg}` }, { status: 500 });
  }
}