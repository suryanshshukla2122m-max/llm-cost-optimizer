import CalculatorLoader from "@/components/CalculatorLoader";
import { APP_NAME } from "@/lib/brand";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1C1B18]">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E5DE] bg-[#FAF9F6]/90 backdrop-blur-md transition-colors duration-200">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <a href="#" className="group flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#134E32] text-sm font-bold text-[#FAF9F6] transition-transform duration-200 group-hover:scale-105 group-hover:bg-[#196642]">
              T
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-serif text-lg font-semibold tracking-tight text-[#1C1B18] transition-colors group-hover:text-[#134E32]">
                {APP_NAME}
              </span>
              <span className="text-xs text-[#6E6B63]">by Meterline</span>
            </div>
          </a>

          <div className="flex items-center gap-3 text-xs text-[#57544D]">
            <span className="hidden items-center gap-2 rounded-full border border-[#E2DFD7] bg-white px-3.5 py-1 font-medium transition-all duration-200 hover:border-[#134E32]/40 hover:bg-[#EFF8F3] hover:text-[#134E32] sm:inline-flex">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#134E32]" />
              24 models · Verified Dec 2026 pricing
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
        {/* Clean Editorial Intro */}
        <div className="animate-enter mb-10 max-w-3xl">
          <p className="text-xs font-semibold tracking-widest text-[#134E32] uppercase">
            LLM Cost &amp; Routing Audit
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight text-[#1C1B18] sm:text-5xl sm:leading-[1.12]">
            See how much your LLM bill can shrink.
          </h1>
          <p className="mt-3.5 text-base leading-relaxed text-[#57544D] sm:text-lg">
            Enter your models and monthly traffic—or paste a quick description—to get a clear,
            line-by-line savings plan with zero double-counting.
          </p>
        </div>

        <CalculatorLoader />

        <footer className="mt-20 border-t border-[#E7E5DE] pt-8 text-xs text-[#78746B]">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p>
              <strong className="font-semibold text-[#3F3D37]">{APP_NAME}</strong> · Official
              provider rates checked Dec 15, 2026. Deterministic math—no AI used in cost figures.
            </p>
            <p>Meterline is a fictional company created for this assignment.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}