import CalculatorLoader from "@/components/CalculatorLoader";
import { APP_NAME } from "@/lib/brand";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] bg-subtle-grid">
      {/* Top Product Navbar */}
      <nav className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-950 font-mono text-xs font-bold text-emerald-400 shadow-xs">
              TT
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-950">
              {APP_NAME}
            </span>
            <span className="hidden rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-500 sm:inline-block">
              by Meterline
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              24 models · Dec 2026 pricing
            </span>
            <a
              href="#results-heading"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-800 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50"
            >
              Jump to report ↓
            </a>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        {/* Hero Section */}
        <header className="mb-10 grid gap-6 border-b border-slate-200 pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              Deterministic Cost Audit · Zero Login Required
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl sm:leading-[1.12]">
              Find out how much your LLM bill can shrink.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Model your production traffic line by line. We compute exact monthly and annual
              savings across model downgrades, prompt caching, batch windows, and easy-traffic
              routing—with zero double-counting.
            </p>
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                How the math works
              </p>
              <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                <li className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-600">01</span>
                  Official provider list rates verified Dec 2026
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-600">02</span>
                  Sequential levers (no stacked double-counting)
                </li>
                <li className="flex items-center gap-2">
                  <span className="font-mono font-bold text-emerald-600">03</span>
                  100% deterministic code—zero AI in cost math
                </li>
              </ul>
            </div>
          </div>
        </header>

        <CalculatorLoader />

        <footer className="mt-20 border-t border-slate-200 pt-8">
          <div className="flex flex-col justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-700">{APP_NAME}</span>
              <span>·</span>
              <span>Prices checked 2026-12-15 from official provider rate cards.</span>
            </div>
            <p>Meterline is a fictional company created for this assignment.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}