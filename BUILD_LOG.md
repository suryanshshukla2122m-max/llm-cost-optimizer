# Build Log — TokenTrim by Meterline

## Day 1
2026-12-14
**Hours worked:** 6.5
**Shipped today:**
- Initialized Next.js 16 + TypeScript + Tailwind CSS project structure and configured Vitest, ESLint, and GitHub Actions CI.
- Verified 24 LLM models across OpenAI, Anthropic, Google, Mistral, DeepSeek, and Groq in `PRICING_SOURCES.md`, `MODEL_TIERS.md`, and `src/data/models.ts`.
- Built the deterministic sequential cost waterfall (`src/lib/engine/index.ts`) and 15 unit/contract tests (`tests/`).
- Implemented `/api/intake` with Gemini structured extraction, Zod validation, and deterministic local fallback parsing, plus Supabase + Resend report persistence (`/api/reports` and `/r/[id]`).
**Learned:** Applying caching and batch discounts on the post-downgrade recommended model rather than the original frontier model avoids inflated savings estimates; separating `email` and `company` at the SQL `SELECT` level guarantees PII cannot leak into shared URLs.
**Stuck on:** Encountered Gemini model endpoint/high-demand errors (`503`) and Supabase `anon` table grant errors on Vercel, solved via multi-model + local fallback and explicit `GRANT INSERT, SELECT` policies.
**Tomorrow:** Redesign the UI into a warm editorial FinOps workspace, capture screenshots, record demo video, and finalize docs.

---

## Day 2
2026-12-15
**Hours worked:** 5.5
**Shipped today:**
- Redesigned the interface with a warm alabaster theme (`#FAF9F6`), deep forest accents (`#134E32`), `DM Sans` + `Fraunces` typography, subtle hover transitions, and a sticky right-hand annual savings card.
- Verified `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` with zero errors and deployed to Vercel.
- Recorded the product demo video, captured UI screenshots in `public/screenshots/`, and finalized `README.md`, `RETRO.md`, `BUILD_LOG.md`, and project documentation.
**Learned:** A two-column layout where every input tweak immediately updates a sticky summary card dramatically improves clarity compared to stacking inputs above results.
**Stuck on:** None—all core features, tests, and live endpoints are verified and operational.
**Tomorrow:** Final submission review.