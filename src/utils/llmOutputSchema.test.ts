import { describe, expect, it } from 'vitest';
import { validateLlmWorkloadJsonOutput } from './llmOutputSchema';

describe('validateLlmWorkloadJsonOutput', () => {
  it('accepts valid structured LLM workload extraction JSON without pricing fields', () => {
    const validPayload = JSON.stringify({
      workloads: [
        {
          name: 'Customer Support Bot',
          provider: 'OpenAI',
          model: 'gpt-6.2-sol',
          taskType: 'Chat',
          qualityRequirement: 'High',
          monthlyRequests: 25000,
          avgInputTokens: 1400,
          avgOutputTokens: 320,
          repeatedPrefixPercent: 60,
          batchEligiblePercent: 0,
        },
      ],
      assumptionsUsed: ['Assumed 60% shared system prompt prefix.'],
    });

    const result = validateLlmWorkloadJsonOutput(validPayload);

    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.data.workloads).toHaveLength(1);
      expect(result.data.workloads[0].provider).toBe('OpenAI');
      expect(result.data.workloads[0].monthlyRequests).toBe('25000');
      expect(result.data.assumptionsUsed).toHaveLength(1);
    }
  });

  it('rejects malformed JSON and missing required fields', () => {
    const malformed = validateLlmWorkloadJsonOutput('{ not valid json');
    expect(malformed.valid).toBe(false);
    expect(malformed.errors[0]).toContain('not valid JSON');

    const missingFields = validateLlmWorkloadJsonOutput(
      JSON.stringify({ workloads: [{ name: 'Incomplete' }] })
    );
    expect(missingFields.valid).toBe(false);
    expect(missingFields.errors.length).toBeGreaterThan(3);
  });

  it('rejects mismatched provider/model pairs and out-of-range numeric values', () => {
    const invalidEnumsAndRanges = JSON.stringify({
      workloads: [
        {
          name: 'Bad Combo',
          provider: 'Anthropic',
          model: 'gpt-6.3-astra', // belongs to OpenAI, not Anthropic
          taskType: 'Chat',
          qualityRequirement: 'Balanced',
          monthlyRequests: 0, // must be >= 1
          avgInputTokens: 100.5, // must be integer
          avgOutputTokens: 200,
          repeatedPrefixPercent: 140, // must be <= 100
          batchEligiblePercent: -5, // must be >= 0
        },
      ],
    });

    const result = validateLlmWorkloadJsonOutput(invalidEnumsAndRanges);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('not a valid model'))).toBe(true);
    expect(result.errors.some((e) => e.includes('monthlyRequests'))).toBe(true);
    expect(result.errors.some((e) => e.includes('repeatedPrefixPercent'))).toBe(
      true
    );
  });

  it('rejects LLM output that attempts to inject invented pricing or cost numbers', () => {
    const hallucinatedCostPayload = JSON.stringify({
      workloads: [
        {
          name: 'Hallucinated Cost Line',
          provider: 'Google Gemini',
          model: 'gemini-3.8-flash',
          taskType: 'RAG/Q&A',
          qualityRequirement: 'Balanced',
          monthlyRequests: 10000,
          avgInputTokens: 2000,
          avgOutputTokens: 400,
          repeatedPrefixPercent: 50,
          batchEligiblePercent: 20,
          estimatedMonthlyCostUsd: 12.34,
          inputPer1MTokensUsd: 0.75,
        },
      ],
    });

    const result = validateLlmWorkloadJsonOutput(hallucinatedCostPayload);
    expect(result.valid).toBe(false);
    expect(
      result.errors.some((e) => e.includes('forbidden pricing/cost fields'))
    ).toBe(true);
  });
});
