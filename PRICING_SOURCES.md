# TokenWise LLM Pricing & Benchmark Sources

All pricing data in [src/data/modelPricing.ts](src/data/modelPricing.ts) and task-specific quality profiles in [src/data/modelQualityTiers.ts](src/data/modelQualityTiers.ts) are strictly separated from the deterministic calculation engine in [src/utils/costEngine.ts](src/utils/costEngine.ts).

TokenWise **only** treats official provider documentation as verified. Third-party aggregators are never used as verified pricing sources, and unverified models or rate components are explicitly marked `unavailable` (`null`).

**Last Verified:** `2026-12-15`  
**Currency & Unit:** USD per `1,000,000` (1M) tokens (and per 1M tokens/hour for cache storage)

---

## 1. Official Provider Documentation Sources

| Provider | Official Source URL | Verification Date | Coverage & Policy Notes |
| :--- | :--- | :--- | :--- |
| **OpenAI** | https://openai.com/api/pricing | `2026-12-15` | Covers flagship (`gpt-6.3-astra`), mid-tier (`gpt-6.2-sol`, `gpt-6.1-terra`), smallest (`gpt-6-luna`), and legacy GPT-4.1 lines. Standard automatic caching charges `0` write/storage fees. Batch API provides 50% off and does not stack with caching. |
| **Anthropic** | https://platform.claude.com/docs/en/about-claude/pricing | `2026-12-15` | Covers flagship (`claude-opus-5-5`), mid-tier (`claude-sonnet-5-5`), smallest (`claude-haiku-5-5` `<=100K` tier), and legacy Claude 4 models. 5-min TTL cache writes cost `1.25x` base input; Batch API gives 50% off and **stacks** with prompt caching. |
| **Google Gemini** | https://ai.google.dev/gemini-api/docs/pricing | `2026-12-15` | Covers flagship (`gemini-4-carbon`), mid-tier (`gemini-3.8-flash`, `gemini-3.1-flash-lite`), and smallest (`gemini-2.5-flash-lite`). Includes explicit hourly context cache storage fees (`$0.50–$1.00 / 1M tokens / hr`). Batch API gives 50% off (does not stack with caching). |
| **Mistral** | https://mistral.ai/pricing | `2026-12-15` | Covers flagship (`mistral-large-latest`), reasoning/mid-tier (`magistral-medium`, `mistral-small-latest`, `ministral-3-8b`), and smallest (`ministral-3-3b`). Cached input is verified only for `mistral-large-latest` (`$0.07/1M`); others are marked `unavailable`. Batch API offers 50% off. |
| **DeepSeek** | https://api-docs.deepseek.com/quick_start/pricing | `2026-12-15` | Covers active flagship (`deepseek-v4-pro`) and fast/smallest (`deepseek-flash`). Uses conservative Peak-hour rates (`01:00–04:00` & `06:00–10:00 UTC` Mon–Fri; Off-Peak is 50% lower). Retired aliases (`deepseek-chat`, `deepseek-reasoner`) are marked `unavailable`. |
| **Groq** | https://groq.com/pricing | `2026-12-15` | Covers verified public rates (`qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, `openai/gpt-oss-20b`). Enterprise/custom models (`llama-3.3-70b-versatile`, `llama-3.1-8b-instant`) are marked `unavailable` rather than relying on third-party rates. Batch API (50% off) explicitly does not stack with prompt caching. |

---

## 2. Verified Model Pricing Summary (USD per 1M Tokens)

### OpenAI (`https://openai.com/api/pricing`)
| Model ID | Tier | Input | Output | Cache Read | Cache Write / Storage | Batch In / Out |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `gpt-6.3-astra` | Flagship | `$8.00` | `$40.00` | `$0.40` | `$0` / `$0` | `$4.00` / `$20.00` |
| `gpt-6.2-sol` | Mid-Tier | `$2.00` | `$10.00` | `$0.10` | `$0` / `$0` | `$1.00` / `$5.00` |
| `gpt-6.1-terra` | Mid-Tier | `$1.00` | `$5.00` | `$0.05` | `$0` / `$0` | `$0.50` / `$2.50` |
| `gpt-6-luna` | Smallest | `$0.10` | `$0.50` | `$0.01` | `$0` / `$0` | `$0.05` / `$0.25` |
| `gpt-4.1` | Legacy | `$2.00` | `$8.00` | `$0.50` | `$0` / `$0` | `$1.00` / `$4.00` |
| `gpt-4.1-mini` | Legacy | `$0.40` | `$1.60` | `$0.10` | `$0` / `$0` | Unavailable |
| `gpt-4.1-nano` | Legacy | `$0.10` | `$0.40` | `$0.025` | `$0` / `$0` | Unavailable |

### Anthropic (`https://platform.claude.com/docs/en/about-claude/pricing`)
| Model ID | Tier | Input | Output | Cache Read | Cache Write (5m TTL) | Batch In / Out |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `claude-opus-5-5` | Flagship | `$4.00` | `$20.00` | `$0.20` | `$5.00` | `$2.00` / `$10.00` |
| `claude-sonnet-5-5` | Mid-Tier | `$2.00` | `$10.00` | `$0.10` | `$2.50` | `$1.00` / `$5.00` |
| `claude-haiku-5-5` | Smallest (`<=100K`) | `$0.10` | `$0.50` | `$0.01` | `$0.125` | `$0.05` / `$0.25` |
| `claude-opus-4` | Legacy | `$15.00` | `$75.00` | `$1.50` | `$18.75` | `$7.50` / `$37.50` |
| `claude-sonnet-4` | Legacy | `$3.00` | `$15.00` | `$0.30` | `$3.75` | `$1.50` / `$7.50` |

### Google Gemini (`https://ai.google.dev/gemini-api/docs/pricing`)
| Model ID | Tier | Input | Output | Cache Read | Cache Storage (/hr) | Batch In / Out |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| `gemini-4-carbon` | Flagship | `$4.00` | `$20.00` | `$0.20` | `$0.50` | `$2.00` / `$10.00` |
| `gemini-3.8-flash` | Mid-Tier | `$0.75` | `$3.75` | `$0.075` | `$0.50` | `$0.375` / `$1.875` |
| `gemini-3.1-flash-lite` | Compact | `$0.25` | `$1.50` | `$0.025` | `$1.00` | `$0.125` / `$0.75` |
| `gemini-2.5-flash-lite` | Smallest | `$0.10` | `$0.40` | `$0.01` | `$1.00` | `$0.05` / `$0.20` |

### Mistral (`https://mistral.ai/pricing`)
| Model ID | Tier | Input | Output | Cache Read | Batch In / Out |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `mistral-large-latest` | Flagship | `$0.70` | `$2.10` | `$0.07` | `$0.35` / `$1.05` |
| `magistral-medium` | Mid-Tier | `$2.00` | `$5.00` | Unavailable | `$1.00` / `$2.50` |
| `mistral-small-latest` | Mid-Tier | `$0.15` | `$0.60` | Unavailable | `$0.075` / `$0.30` |
| `ministral-3-8b` | Compact | `$0.15` | `$0.15` | Unavailable | `$0.075` / `$0.075` |
| `ministral-3-3b` | Smallest | `$0.10` | `$0.10` | Unavailable | `$0.05` / `$0.05` |

### DeepSeek (`https://api-docs.deepseek.com/quick_start/pricing`)
| Model ID | Tier | Input (Miss, Peak) | Output (Peak) | Cache Hit (Peak) | Batch |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `deepseek-v4-pro` | Flagship | `$1.32` | `$3.96` | `$0.044` | Unavailable |
| `deepseek-flash` | Fast / Smallest | `$0.30` | `$1.20` | `$0.006` | Unavailable |
| `deepseek-chat` | Retired | Unavailable | Unavailable | Unavailable | Unavailable |
| `deepseek-reasoner` | Retired | Unavailable | Unavailable | Unavailable | Unavailable |

### Groq (`https://groq.com/pricing`)
| Model ID | Tier | Input | Output | Cache Read | Batch In / Out |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `qwen/qwen3.8-27b` | Flagship | `$0.80` | `$4.00` | Unavailable | `$0.40` / `$2.00` |
| `openai/gpt-oss-120b` | Mid-Tier | `$0.33` | `$0.71` | `$0.17` | `$0.165` / `$0.355` |
| `openai/gpt-oss-20b` | Smallest | `$0.17` | `$0.36` | `$0.09` | `$0.085` / `$0.18` |
| `llama-3.3-70b-versatile` | Enterprise | Unavailable | Unavailable | Unavailable | Unavailable |
| `llama-3.1-8b-instant` | Enterprise | Unavailable | Unavailable | Unavailable | Unavailable |

---

## 3. Task-Specific Quality Tier Sources

Quality ceilings in [src/data/modelQualityTiers.ts](src/data/modelQualityTiers.ts) are mapped from official provider capability documentation and published model benchmarks:
- **OpenAI:** GPT-6 tier positioning and GPT-4.1 (`54.6%` SWE-bench Verified) + Nano extraction/classification recommendations (`https://openai.com/api/pricing`).
- **Anthropic:** Claude 5.5 Opus (sustained long-horizon reasoning), Sonnet (everyday coding & agents), and Haiku (high-volume triage, extraction, live support) documentation (`https://platform.claude.com/docs/en/about-claude/pricing`).
- **Google Gemini:** Pro/Carbon (complex reasoning), Flash (balanced production), and Flash-Lite (classification, translation, high-volume data processing) positioning (`https://ai.google.dev/gemini-api/docs/pricing`).
- **Mistral:** Mistral Large 4 (1M context frontier agentic coding), Mistral Small 4 (unified hybrid MoE), and Ministral 3 (3B/8B edge routing & parsing) model cards (`https://mistral.ai/pricing`).
- **DeepSeek:** DeepSeek-V4-Pro and DeepSeek-V4.1-Flash (`~61.1` Terminal Bench 4.1, `~83.3` OSWorld V2.1) official specs (`https://api-docs.deepseek.com/quick_start/pricing`).
- **Groq:** Official supported model tiers (`https://groq.com/pricing`).

---

## 4. Sequential Optimization Waterfall & Non-Double-Counting Guarantees

TokenWise prevents double-counting by computing levers in strict sequential order on residual spend:

1. **On-Demand Baseline ($C_0$):** Current model at `0%` caching and `0%` batch.
2. **Current Configured Cost ($C_1$):** Disjoint partitioning of synchronous vs. batch requests, plus `95%` cache-hit / `5%` cache-write modeling (including Anthropic `1.25x` write surcharges and Gemini `720 hrs/month` storage fees).
3. **Model Routing ($C_2$):** Uses an explicit `70%` routed / `30%` primary traffic split toward the lowest-cost active (non-legacy) same-provider model that satisfies the workload's `TaskType` and `QualityRequirement`. (Full `100%` downgrade is reported separately as an alternative—never added on top of routing.)
4. **Meterline Committed Capacity ($C_3$):** Applies the assumed flat `20%` discount strictly to the **post-routing residual cost** $C_2$ ($C_3 = 0.80 \times C_2$).

Mathematical invariant enforced and unit-tested:
$$(C_0 - C_1) + (C_1 - C_2) + (C_2 - C_3) = C_0 - C_3$$
