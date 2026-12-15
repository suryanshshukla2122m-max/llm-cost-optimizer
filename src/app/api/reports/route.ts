import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";
import { workloadSchema } from "@/lib/workload";
import { analyseWorkload } from "@/lib/engine";
import { MODELS } from "@/data/models";
import { money } from "@/lib/format";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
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
      return NextResponse.json({ error: "Failed to save report." }, { status: 500 });
    }

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const shareUrl = `${baseUrl}/r/${data.id}`;

    if (email && process.env.RESEND_API_KEY) {
      await resend.emails.send({
        from: "TokenTrim <onboarding@resend.dev>",
        to: email,
        subject: `Your LLM Cost Report: Save ${money(result.totals.annualSavings)}/year`,
        html: `<p>Here is your shareable LLM optimization report:</p>
               <p><a href="${shareUrl}">${shareUrl}</a></p>
               <p>Current spend: ${money(result.totals.currentCost)}/mo → Optimized: ${money(result.totals.optimizedCost)}/mo.</p>`,
      }).catch(() => {});
    }

    return NextResponse.json({ id: data.id, shareUrl });
  } catch {
    return NextResponse.json({ error: "Server error saving report." }, { status: 500 });
  }
}