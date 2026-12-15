# Model Tiers

Each model has one quality class: **3 = frontier**, **2 = mid**, **1 = small**.
A model is allowed for a line only if its class is at least the minimum for that task and quality requirement.

## Minimum class per task type

| Task | must stay frontier | good enough is fine | cheapest that works |
|---|---|---|---|
| Chat | 3 | 2 | 1 |
| Classification / extraction | 3 | 1 | 1 |
| Summarisation | 3 | 2 | 1 |
| Code generation | 3 | 2 | 2 |
| RAG / Q&A | 3 | 2 | 1 |
| Agentic / multi-step | 3 | 3 | 2 |

Reasoning: short, well-defined tasks (classification, extraction) are routinely handled by small models; open-ended chat, summaries and RAG need mid-size models for "good enough"; code and tool-using agents fail more often on small models, so they start one class higher.

## Placements

| Class | Models | Evidence (public benchmark / leaderboard / provider docs) |
|---|---|---|
| 3 Frontier | GPT-6.3 Astra, Claude Fable 5.2, Claude Opus 5.5, Gemini 4 Argon | TODO: add the leaderboard or provider-doc link for each |
| 2 Mid | GPT-6.2 Sol, Claude Sonnet 5.5, Gemini 3.5 Flash, Mistral Large 4, DeepSeek V4 Pro, gpt-oss-120b | TODO |
| 1 Small | GPT-6 Luna, Claude Haiku 5.5, Gemini 3.1 Flash-Lite, Mistral Small 4, Ministral 3 3B, DeepSeek V4.1 Flash, gpt-oss-20b | TODO |

## Where I used judgment
- Mistral Large 4 and DeepSeek V4 Pro are placed in class 2, not 3, because I found no public benchmark showing parity with the frontier models. Moving them up would make "must stay frontier" recommendations cheaper, so I chose the conservative placement.
- DeepSeek offers only two models and Groq's open-weight lineup is also small, so they do not have three classes.
- Older models (GPT-5.x, GPT-4.x, Haiku 4.5, Gemini 3.1 Pro) can be selected as "current" but are never recommended.