# PROMPTS.md

## Purpose

The AI Intake feature is designed to convert plain-English descriptions of LLM workloads into structured workload data that can be reviewed and edited by the user.

## Expected Input

Example user description:

"I have 20,000 customer support requests every month. Each request uses around 1,000 input tokens and 300 output tokens. Most requests can use a standard quality model."

## Expected Output Structure

The AI should return JSON in this general structure:

```json
{
  "workloads": [
    {
      "name": "Customer Support",
      "provider": "openai",
      "model": "MODEL_ID_FROM_CATALOG",
      "taskType": "classification",
      "qualityRequirement": "standard",
      "monthlyRequests": 20000,
      "averageInputTokens": 1000,
      "averageOutputTokens": 300,
      "repeatedPrefixPercentage": 0,
      "batchEligiblePercentage": 0
    }
  ],
  "assumptionsUsed": [
    "Quality requirement inferred as standard."
  ]
}
```

The provider, model, task type, and quality values must match the application's supported catalog.

## Prompt Requirements

The intended system prompt should instruct the LLM to:

1. Extract one or more workloads from the user's description.
2. Return valid JSON only.
3. Use only supported provider and model identifiers.
4. Extract request volume and average token counts.
5. Estimate cache and batch percentages only when supported by the description.
6. Record assumptions explicitly.
7. Never generate pricing, cost, or savings values.
8. Avoid inventing missing details.

## Validation

The application includes `validateLlmWorkloadJsonOutput()` in:

`src/utils/llmOutputSchema.ts`

The validator checks:

- Valid JSON structure.
- A non-empty workloads array.
- Supported providers and models.
- Supported task types and quality requirements.
- Positive integer request and token values.
- Percentages between 0 and 100.
- Absence of pricing and cost fields.

## Failure Handling

Invalid JSON or unsupported values are rejected by the validator. The manual workload form remains the alternative input method.

## Current Limitation

The schema validator is implemented, but the AI Intake requires server-side LLM configuration. The feature should not be described as fully operational until a configured API integration has been tested.

## Prompt Development Notes

This document describes the intended prompt requirements and output contract. It does not claim that a particular production prompt or successful live AI extraction has been verified.
