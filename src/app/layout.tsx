import type { Metadata } from "next";
import { DM_Sans, Fraunces } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TokenTrim by Meterline — LLM Spend & Savings Calculator",
  description:
    "Model your production LLM traffic and see exact monthly and annual savings across model tiers, prompt caching, batch windows, and routing.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${dmSans.variable} ${fraunces.variable}`}>
      <body className="min-h-screen bg-[#FAF9F6] font-sans text-[#1C1B18] antialiased selection:bg-[#D8EFE2] selection:text-[#0B3B24]">
        {children}
      </body>
    </html>
  );
}