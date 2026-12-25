# Task suitability • December 25 review

0 excludes a model, 1 permits simple cases, 2 permits general use and 3 admits a model to the frontier shortlist. These are product judgments. The linked provider material describes capabilities but does not establish task equivalence. A high extraction score assumes a fixed schema and unambiguous inputs. Tier 3 for extraction alone does not qualify a model for frontier coding.

| Model evidence | Chat | Extraction | Summary | Code | RAG | Agent | Reasoning and limits |
|---|---|---|---|---|---|---|---|
| [GPT-6.3 Astra](https://developers.openai.com/api/docs/models) | 3 | 3 | 3 | 3 | 3 | 3 | Flagship reasoning and coding support the highest gate. General tasks inherit it. |
| [GPT-6.1 Terra](https://developers.openai.com/api/docs/models) | 2 | 3 | 2 | 2 | 2 | 2 | Writing and computer use support general work. Precise inputs suggest a structured extraction trial. |
| [GPT-6 Luna](https://developers.openai.com/api/docs/models) | 1 | 2 | 1 | 1 | 1 | 1 | Focused high-volume work fits labels. Require review on open-ended tasks. |
| [Claude Fable 5.2](https://platform.claude.com/docs/en/about-claude/models/overview) | 3 | 3 | 3 | 3 | 3 | 3 | Long-horizon reasoning supports demanding agents and complex synthesis. |
| [Claude Opus 5.6](https://platform.claude.com/docs/en/about-claude/models/overview) | 3 | 3 | 3 | 3 | 3 | 3 | Long-running code and knowledge work support the highest gate across tasks. |
| [Claude Sonnet 5.6](https://platform.claude.com/docs/en/about-claude/models/overview) | 2 | 3 | 2 | 3 | 2 | 2 | Balanced generalist. The coding and extraction upgrades are judgments requiring replay. |
| [Claude Haiku 5.5](https://platform.claude.com/docs/en/about-claude/models/overview) | 1 | 2 | 1 | 1 | 1 | 1 | Explicit focus on classification and routing. Conservative on multi-turn reasoning. |
| [Gemini Carbon](https://ai.google.dev/gemini-api/docs/models) | 3 | 3 | 3 | 3 | 3 | 3 | Strongest reasoning option in this family for engineering and knowledge work. |
| [Gemini Neon](https://ai.google.dev/gemini-api/docs/models) | 2 | 3 | 2 | 2 | 2 | 2 | Fast complex engineering and knowledge work. Reserve the strictest general gate for Carbon. |
| [Gemini Helium](https://ai.google.dev/gemini-api/docs/models) | 2 | 2 | 2 | 1 | 2 | 1 | High-throughput everyday tasks. Require additional tests for autonomous tools and code. |
| [Mistral Large 4](https://docs.mistral.ai/models/mistral-large-4-0) | 2 | 3 | 2 | 2 | 2 | 2 | Agentic coding and security focus. Extraction rating assumes tightly constrained output. |
| [Mistral Small 4](https://docs.mistral.ai/models/mistral-small-4-0-26-03) | 1 | 2 | 2 | 1 | 1 | 1 | Hybrid instruction and reasoning support short summaries and labels. Limit open-ended use. |
| [Ministral 3B](https://docs.mistral.ai/models/ministral-3-3b-25-12) | 1 | 1 | 1 | 0 | 0 | 0 | Compact 3B model. Exclude grounded answers, code and agents until evaluated. |
| [DeepSeek V4 Pro](https://api-docs.deepseek.com/quick_start/pricing) | 2 | 3 | 2 | 3 | 2 | 2 | Pro reasoning endpoint. Coding and extraction ratings are hypotheses, not a benchmark result. |
| [DeepSeek V4.1 Flash](https://api-docs.deepseek.com/quick_start/pricing) | 2 | 2 | 2 | 2 | 2 | 2 | December Flash update targets long agent sessions. Keep at general level pending replay. |
| [Qwen3.8 27B](https://console.groq.com/docs/model/qwen/qwen3.8-27b) | 2 | 2 | 2 | 2 | 2 | 1 | Multimodal reasoning and JSON schema support. Require a tool reliability test for long agents. |
| [GPT OSS 120B](https://console.groq.com/docs/model/openai/gpt-oss-120b) | 2 | 2 | 2 | 2 | 2 | 1 | Groq lists 90.0% MMLU and schema support. General reasoning does not establish tool reliability. |
| [GPT OSS 20B](https://console.groq.com/docs/model/openai/gpt-oss-20b) | 1 | 2 | 1 | 1 | 1 | 1 | Groq lists 85.3% MMLU and schema support. Favor narrow structured work over complex answers. |

## Validate before switching
Replay the same anonymized cases against both models. Compare label F1 and schema failures for extraction, factual omissions for summaries, test pass rate for code, citation support for RAG, task completion and invalid actions for agents, and blinded preference for chat. Include rare failures and agree on tolerances before reviewing cost. Leave sensitive or unverified traffic on its approved model. No replay results are claimed here.
