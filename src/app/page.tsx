import CalculatorLoader from "@/components/CalculatorLoader";
import { APP_NAME } from "@/lib/brand";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <header className="mb-10 max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-70">{APP_NAME}</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
          Find out how much your LLM bill can shrink
        </h1>
        <p className="mt-4 text-lg opacity-80">
          Tell us which models you run and how much traffic you send. Get a line-by-line cost
          breakdown from deterministic maths, with every price traced to an official pricing page.
        </p>
      </header>
      <CalculatorLoader />
      <footer className="mt-16 border-t border-black/10 pt-6 text-xs opacity-70 dark:border-white/15">
        Prices checked 2026-12-15. Meterline is a fictional company created for this assignment.
      </footer>
    </main>
  );
}