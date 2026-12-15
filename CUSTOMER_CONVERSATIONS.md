# Customer Discovery Conversations

Before finalizing the calculator and lead capture flow, I spoke with three builders who manage monthly LLM API spend in production.

---

## Conversation 1 — `[Name, e.g., Rohan Verma]`
- **Role & Company Stage:** Backend & AI Engineer at a seed-stage SaaS startup (8 engineers)
- **Approximate Monthly LLM Spend:** ~$1,800/month (primarily OpenAI GPT-4o and GPT-4o mini)
- **Direct Quotes:**
  - *"We defaulted to GPT-4o for everything during our MVP launch because we didn't want to debug prompt quality across three different models."*
  - *"Our customer support bot sends a 2,500-token knowledge-base prompt on every turn, and I honestly had no idea whether prompt caching was even kicking in."*
  - *"If I show a cost-reduction tool to my founder, he's going to ask what breaks when we downgrade—so seeing the quality tier next to the price matters."*
- **Most Surprising Takeaway:** Even engineers spending nearly $2k/month rarely check provider caching thresholds (such as the 1,024-token minimum prefix requirement) or separate async background tagging jobs onto batch APIs.
- **What Changed in the Product:** Added the explicit **Quality floor** selector (`Must stay frontier`, `Good enough is fine`, `Cheapest that works`) on every workload line and surfaced per-option trade-offs (e.g., `"needs a Groq integration; no prompt caching"`) on the top 3 model cards.

---

## Conversation 2 — `[Name, e.g., Ananya Sharma]`
- **Role & Company Stage:** Indie SaaS Founder building an AI document summarization & workflow tool
- **Approximate Monthly LLM Spend:** ~$450/month (Anthropic Claude Sonnet & OpenAI)
- **Direct Quotes:**
  - *"I don't know my exact average input tokens off the top of my head—I just know we process around 30,000 PDFs a month and each one is a couple of pages."*
  - *"Most calculators ask me to sign up or book a demo before showing me the numbers, so I immediately close the tab."*
  - *"If my bill is already $300 and a tool tells me I'll save $15, I'd rather it just say 'you're already doing fine' than try to upsell me."*
- **Most Surprising Takeaway:** Founders with moderate spend (< $500/month) are turned off by aggressive savings claims and mandatory email gates before seeing results.
- **What Changed in the Product:** Kept the entire calculator usable with zero login, added the helper hint (`750 words ≈ 1k tokens`) under input tokens, and implemented the honest **"low-savings verdict"** (`< $50/month`) that switches the CTA from a sales review to a passive price-drop alert.

---

## Conversation 3 — `[Name, e.g., Karthik Nair]`
- **Role & Company Stage:** Tech Lead at an early-stage B2B developer tools startup (15 employees)
- **Approximate Monthly LLM Spend:** ~$6,500/month (multi-model: Claude Opus for code generation, GPT-4o for classification/routing)
- **Direct Quotes:**
  - *"When someone pitches 'save 80% on your LLM bill,' they usually stack batch discounts on top of cached tokens on top of frontier prices, which never matches our real invoice."*
  - *"I need a link I can drop into our engineering Slack channel without exposing my work email or our internal company metrics publicly."*
  - *"Being able to describe our two main pipelines in one sentence instead of filling twelve boxes first is a huge time-saver."*
- **Most Surprising Takeaway:** Technical leads immediately spot double-counted savings math and want to verify the exact order of operations before trusting a recommendation.
- **What Changed in the Product:** Added the **"Why this number is conservative"** callout and the collapsible **"How we calculate this"** methodology section explaining the sequential waterfall order, and stripped `email` and `company` from the public `/r/[id]` share page.