# Task suitability

Each digit in order represents Chat, Extraction / classification, Summary, Code, RAG / Q&A, Agent. Zero excludes a model, one permits simple cases, two supports general work and three reserves demanding work. These are provisional engineering judgments from provider positioning and size, not measured accuracy. Pricing pages identify product families but cannot establish task parity. Cross-provider classification is especially uncertain. Require a labeled replay before changing production.

- [GPT-6.3 Astra](https://developers.openai.com/api/docs/pricing) 333333 — Highest reasoning bracket for difficult multi-step work.
- [GPT-6.1 Terra](https://developers.openai.com/api/docs/pricing) 232222 — Generalist with extra room for structured extraction.
- [GPT-6 Luna](https://developers.openai.com/api/docs/pricing) 121111 — Volume-oriented small model, strongest fit for labels.
- [Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/pricing) 333333 — Highest reasoning bracket for difficult multi-step work.
- [Claude Opus 5.6](https://platform.claude.com/docs/en/about-claude/pricing) 333333 — Highest reasoning bracket for difficult multi-step work.
- [Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/pricing) 232322 — Coding specialist, agent reliability still needs testing.
- [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/pricing) 121111 — Volume-oriented small model, strongest fit for labels.
- [Gemini Carbon](https://ai.google.dev/gemini-api/docs/pricing) 333333 — Highest reasoning bracket for difficult multi-step work.
- [Gemini Neon](https://ai.google.dev/gemini-api/docs/pricing) 232222 — Generalist with extra room for structured extraction.
- [Gemini Helium](https://ai.google.dev/gemini-api/docs/pricing) 222121 — Lower general tier with conservative code and tool ratings.
- [Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4-0) 232222 — Generalist with extra room for structured extraction.
- [Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) 122111 — Compact summarization and structured text candidate.
- [Ministral 3B](https://docs.mistral.ai/models/ministral-3-3b-25-12) 111000 — 3B size warrants excluding complex grounded and tool tasks.
- [DeepSeek V4 Pro](https://api-docs.deepseek.com/quick_start/pricing) 232322 — Coding specialist, agent reliability still needs testing.
- [DeepSeek V4.1 Flash](https://api-docs.deepseek.com/quick_start/pricing) 222222 — General candidate with documented agent focus.
- [Qwen3.8 27B](https://console.groq.com/docs/models) 222221 — Hosted open weights, conservative tool-use rating.
- [GPT OSS 120B](https://console.groq.com/docs/models) 222221 — Hosted open weights, conservative tool-use rating.
- [GPT OSS 20B](https://console.groq.com/docs/models) 121111 — Volume-oriented small model, strongest fit for labels.
