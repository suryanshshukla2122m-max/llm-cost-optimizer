# TokenTrim by Meterline — Deterministic LLM Spend & Routing Optimizer

**TokenTrim** is a self-serve FinOps calculator built for CTOs, AI Engineers, and engineering leads running multi-model LLM workloads in production. Users describe their traffic in plain English or configure multi-line workloads manually to get an auditable, deterministic monthly and annual savings plan—with zero double-counting and every rate traced to an official provider pricing page.

- **Live App:** [https://llm-cost-optimizer-gamma.vercel.app](https://llm-cost-optimizer-gamma.vercel.app)
- **Sample Public Report:** [https://llm-cost-optimizer-gamma.vercel.app/r/98e081e5-4516-4afa-8e5b-f08963655e38](https://llm-cost-optimizer-gamma.vercel.app/r/98e081e5-4516-4afa-8e5b-f08963655e38)
- **Demo Video (90s):** `[https://drive.google.com/file/d/1bKot437e2v-fe_2v13tT4M0dc2wpBVdU/view?usp=sharing]`

---


## Screenshots

| Calculator & Sticky Savings Card | Line-by-Line Optimization Plan |
| --- | --- |
| ![Calculator Workspace](public/screenshots/01-calculator-workspace.png) | ![Savings Breakdown](public/screenshots/02-savings-breakdown.png) |

| Savings Levers Breakdown | Save & Share Report Flow |
| --- | --- |
| ![Savings Levers](public/screenshots/03-savings-levers.png) | ![Lead Capture](public/screenshots/04-lead-capture.png) |

## Quick Start & Local Setup

### Prerequisites
- Node.js 20+
- A Supabase project with a `reports` table
- A Google Gemini API key (for optional plain-English intake)
- A Resend API key (for optional report email delivery)

### Installation

```bash
git clone [https://github.com/suryanshshukla2122m-max/llm-cost-optimizer.git](https://github.com/suryanshshukla2122m-max/llm-cost-optimizer.git)
cd llm-cost-optimizer
npm install



https://drive.google.com/file/d/1bKot437e2v-fe_2v13tT4M0dc2wpBVdU/view?usp=sharing