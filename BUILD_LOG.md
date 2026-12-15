# Build Log

## Day 1 — 2026-12-14
**Hours worked:** 3
**Shipped today:** Created the Next.js (TypeScript, Tailwind) project, pushed it to GitHub, set up Vitest and Zod, added skeletons for all required docs, added the GitHub Actions CI workflow, and deployed to Vercel.
**Learned:** Keeping a project inside OneDrive makes the dev server slow and causes permission errors, so I moved it to C:\dev. Also hit a peer dependency conflict between Vitest and @types/node and fixed it by aligning @types/node with my Node version.
**Stuck on:** Moving the folder out of OneDrive and the Vitest install conflict.
**Tomorrow:** Collect official prices for six providers into PRICING_SOURCES.md and start the cost engine with tests.

## Day 2 — 2026-12-15
**Hours worked:** 4
**Shipped today:** Verified current prices from official pages for six providers, wrote the typed model data, built the deterministic cost engine (downgrade, caching, batch, routing, committed capacity) and 8 tests, including one proving lever savings are not double counted.
**Learned:** Providers price caching differently (GPT-6 and Claude charge a write fee, Google and DeepSeek do not), and Google's batch discount does not apply to cached tokens.
**Stuck on:** Some provider pages were unclear or inconsistent (Google, Groq, Mistral batch), so I flagged those prices for a manual re-check.
**Tomorrow:** Workload form with persistence and the results page.

## Day 3 — 2026-12-16
**Hours worked:** 4
**Shipped today:** Multi-line workload form with state saved in localStorage and validated with a Zod schema, plus the results page: headline numbers, per-line table, top-3 model options, lever chart and an honest low-savings message.
**Learned:** Reading localStorage during render causes hydration mismatches, so the calculator loads client-side only.
**Stuck on:** (write what really slowed you down)
**Tomorrow:** Plain-English intake with an LLM, schema validation and a manual-form fallback.