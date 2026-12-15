# Pricing Sources

All prices are USD per 1M tokens, standard (non-priority) processing, checked 2026-12-15.
Cache write is the short-duration write rate where the provider charges one.

## OpenAI — https://developers.openai.com/api/docs/pricing
- GPT-6.3 Astra: input $8.00 / output $40.00 — cache read $0.40 / write (30m) $10.00 — batch 50% — checked 2026-12-15
- GPT-6.2 Sol: $2.00 / $10.00 — read $0.10 / write $2.50 — batch 50% — checked 2026-12-15
- GPT-6 Luna: $0.10 / $0.50 — read $0.01 / write $0.125 — batch 50% — checked 2026-12-15
- GPT-5.5: $5.00 / $30.00 — read $0.50 — batch 50% — checked 2026-12-15
- GPT-5.4: $2.50 / $15.00 — read $0.25 — batch 50% — checked 2026-12-15
- GPT-4.1: $2.00 / $8.00 — read $0.50 — batch 50% — checked 2026-12-15
- GPT-4o: $2.50 / $10.00 — read $1.25 — batch 50% — checked 2026-12-15
- GPT-4o mini: $0.15 / $0.60 — read $0.075 — batch 50% — checked 2026-12-15

## Anthropic — https://platform.claude.com/docs/en/about-claude/pricing
- Claude Fable 5.2: $8 / $40 — cache read $0.20 / 5m write $10 — batch 50% — checked 2026-12-15
- Claude Opus 5.5: $4 / $20 — read $0.20 / write $5 — batch 50% — checked 2026-12-15
- Claude Sonnet 5.5: $2 / $10 — read $0.10 / write $2.50 — batch 50% — checked 2026-12-15
- Claude Haiku 5.5 (prompts up to 100K): $0.10 / $0.50 — read $0.01 / write $0.125 — batch 50% — checked 2026-12-15
- Claude Haiku 4.5: $1 / $5 — read $0.10 / write $1.25 — batch 50% — checked 2026-12-15

## Google (Gemini) — https://ai.google.dev/gemini-api/docs/pricing
- Gemini 4 Argon (rates from 1 Dec 2026): $4.00 / $20.00 — cache read $0.20 — batch $2.00 / $10.00 — checked 2026-12-15
- Gemini 3.5 Flash: $1.50 / $9.00 — cache read $0.15 — batch $0.75 / $4.50 — checked 2026-12-15
- Gemini 3.1 Flash-Lite: $0.25 / $1.50 — cache read $0.025 — batch $0.125 / $0.75 — checked 2026-12-15
- Gemini 3.1 Pro Preview (prompts up to 200K): $2.00 / $12.00 — cache read $0.20 — batch $1.00 / $6.00 — checked 2026-12-15
- Note: Google also charges a per-hour cache storage fee; the engine ignores it. Batch does not discount cached input.

## Mistral — https://docs.mistral.ai/inference/pricing
- Mistral Large 4: $0.70 / $2.10 — cached input $0.07 — batch assumed 50% — checked 2026-12-15
- Mistral Small 4: $0.15 / $0.60 — no cached-input price listed — checked 2026-12-15
- Ministral 3 (3B): $0.10 / $0.10 — checked 2026-12-15
- Note: a third-party article lists Large 4 at $1.36 / $4.18; the official page showed $0.70 / $2.10, which is what the engine uses.

## DeepSeek — https://api-docs.deepseek.com/quick_start/pricing
- DeepSeek V4 Pro (peak rate): $1.32 / $3.96 — cache hit $0.044 — no batch API — checked 2026-12-15
- DeepSeek V4.1 Flash (peak rate): $0.30 / $1.20 — cache hit $0.006 — no batch API — checked 2026-12-15
- Off-peak rates are half of these.

## Open-weight models on Groq — https://console.groq.com/docs/models
- gpt-oss-120b: $0.15 / $0.60 — batch 50% — checked 2026-12-15
- gpt-oss-20b: $0.075 / $0.30 — batch 50% — checked 2026-12-15
- Note: Groq's Llama models were listed as "contact sales", so gpt-oss (open-weight) is used instead.