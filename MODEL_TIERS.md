# MODEL_TIERS.md

## Purpose

This document describes the model categories currently represented in the TokenWise workload catalog.

## Providers Supported in the Catalog

1. OpenAI
2. Anthropic
3. Google Gemini
4. Mistral
5. DeepSeek
6. Groq (hosted open-weight models)

## Model Categories

The current catalog uses the following categories:

| Category | Intended Use |
|---|---|
| Flagship | Complex tasks requiring stronger capabilities |
| Mid-Tier | General production workloads |
| Smallest / Compact | Simpler tasks where lower cost and latency are priorities |
| Reasoning | Tasks requiring additional reasoning capabilities |
| Legacy / Unavailable | Models retained for reference but not recommended for new workloads |

## Quality Requirements

The application supports four quality requirements:

- **Standard:** Straightforward formatting, routing, and lightweight tasks.
- **Balanced:** General production tasks with attention to quality and efficiency.
- **High:** Tasks requiring stronger instruction following and reasoning.
- **Critical:** Tasks requiring maximum accuracy and minimal tolerance for errors.

## Task Types

The workload catalog supports:

- Chat
- Classification/Extraction
- Summarisation
- Code Generation
- RAG/Q&A
- Agentic

## Selection Considerations

Model selection should consider:

1. Task complexity.
2. Required response quality.
3. Input and output token volume.
4. Latency requirements.
5. Model availability and pricing.

A smaller model should only replace a stronger model when it meets the workload's quality requirements.

## Verification Status

The categories above reflect the labels in `src/data/workloadCatalog.ts`.

They are catalog classifications, not independently verified benchmark rankings.

Before production use, each model ID, provider availability, and quality placement must be checked against official provider documentation and relevant public benchmarks.

No benchmark-based claim is made in this document without supporting evidence.

## Future Improvements

- Verify all model IDs against official provider catalogs.
- Add official benchmark references for each quality placement.
- Track model availability and retirement status.
- Re-evaluate tiers as provider models change.
