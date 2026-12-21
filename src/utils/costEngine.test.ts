
import Decimal from 'decimal.js';
import { describe, expect, it } from 'vitest';
import type { WorkloadLine } from '../types';
import {
  calculateAggregateCosts,
  calculateWorkloadCost,
  formatUsd,
} from './costEngine';

function makeWorkload(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'w-1',
    name: 'Test Workload',
    provider: 'OpenAI',
    model: 'gpt-6.2-sol',
    taskType: 'Chat',
    qualityRequirement: 'Balanced',
    monthlyRequests: '1000',
    avgInputTokens: '1000',
    avgOutputTokens: '1000',
    repeatedPrefixPercent: '0',
    batchEligiblePercent: '0',
    ...overrides,
  };
}

describe('calculateWorkloadCost', () => {
  it('calculates exact on-demand input, output, and total monthly costs', () => {
    // 1M input + 1M output on OpenAI GPT-6.2 Sol
    const result = calculateWorkloadCost(makeWorkload());

    expect(result.pricingStatus).toBe('verified');
    expect(result.inputCostUsd).toBe('2.00000000');
    expect(result.outputCostUsd).toBe('10.00000000');
    expect(result.totalCostUsd).toBe('12.00000000');
    expect(result.cachingApplied).toBe(false);
    expect(result.batchApplied).toBe(false);
  });

  it('includes OpenAI 30-minute cache-write costs in input cost', () => {
    // GPT-6.2 Sol: $2.00 input, $0.10 cache read, $2.50 cache write
    // 1M repeated input tokens:
    // 95% cache read = $0.095
    // 5% cache write = $0.125
    // Total input = $0.220
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'OpenAI',
        model: 'gpt-6.2-sol',
        repeatedPrefixPercent: '100',
      })
    );

    expect(result.cacheReadCostUsd).toBe('0.09500000');
    expect(result.cacheWriteCostUsd).toBe('0.12500000');
    expect(result.inputCostUsd).toBe('0.22000000');
  });

  it('maintains decimal-safe precision with 95% cache hit / 5% miss on sub-cent DeepSeek rates', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'DeepSeek',
        model: 'deepseek-flash',
        repeatedPrefixPercent: '100',
      })
    );

    expect(result.pricingStatus).toBe('verified');
    expect(result.cacheReadCostUsd).toBe('0.00570000');
    expect(result.cacheWriteCostUsd).toBe('0.00000000');
    expect(result.inputCostUsd).toBe('0.02070000');
    expect(result.outputCostUsd).toBe('1.20000000');
    expect(result.totalCostUsd).toBe('1.22070000');
    expect(result.cachingApplied).toBe(true);
  });

  it('includes explicit Anthropic 5-minute TTL cache-write costs (1.25x) in input cost', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'Anthropic',
        model: 'claude-sonnet-5-5',
        repeatedPrefixPercent: '100',
      })
    );

    expect(result.cacheReadCostUsd).toBe('0.09500000');
    expect(result.cacheWriteCostUsd).toBe('0.12500000');
    expect(result.cacheStorageCostUsd).toBe('0.00000000');
    expect(result.inputCostUsd).toBe('0.22000000');
    expect(result.outputCostUsd).toBe('10.00000000');
    expect(result.totalCostUsd).toBe('10.22000000');
  });

  it('includes Google Gemini hourly context cache storage fees over 720 hours/month', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'Google Gemini',
        model: 'gemini-3.8-flash',
        monthlyRequests: '100',
        avgInputTokens: '10000',
        avgOutputTokens: '1000',
        repeatedPrefixPercent: '100',
      })
    );

    expect(result.cacheReadCostUsd).toBe('0.07125000');
    expect(result.cacheStorageCostUsd).toBe('3.60000000');
    expect(result.inputCostUsd).toBe('3.70875000');
  });

  it('applies prompt caching on sync traffic and non-stacking batch pricing on OpenAI', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'OpenAI',
        model: 'gpt-4.1',
        repeatedPrefixPercent: '50',
        batchEligiblePercent: '50',
      })
    );

    expect(result.inputCostUsd).toBe('1.14375000');
    expect(result.outputCostUsd).toBe('6.00000000');
    expect(result.totalCostUsd).toBe('7.14375000');
    expect(result.cachingApplied).toBe(true);
    expect(result.batchApplied).toBe(true);
    expect(result.warnings.some((w) => w.includes('does not stack'))).toBe(true);
  });

  it('stacks prompt caching (read & write) with 50% batch discounts on Anthropic', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'Anthropic',
        model: 'claude-sonnet-5-5',
        repeatedPrefixPercent: '100',
        batchEligiblePercent: '100',
      })
    );

    expect(result.cacheReadCostUsd).toBe('0.04750000');
    expect(result.cacheWriteCostUsd).toBe('0.06250000');
    expect(result.inputCostUsd).toBe('0.11000000');
    expect(result.outputCostUsd).toBe('5.00000000');
    expect(result.totalCostUsd).toBe('5.11000000');
    expect(result.cachingApplied).toBe(true);
    expect(result.batchApplied).toBe(true);
  });

  it('recommends deterministic model downgrade only when documented task quality ceiling is met', () => {
    const eligible = calculateWorkloadCost(
      makeWorkload({
        provider: 'OpenAI',
        model: 'gpt-6.3-astra',
        taskType: 'Classification/Extraction',
        qualityRequirement: 'Balanced',
      })
    );
    expect(eligible.downgradeRecommendation?.available).toBe(true);
    expect(eligible.downgradeRecommendation?.targetModelId).toBe('gpt-6-luna');

    const blockedByQuality = calculateWorkloadCost(
      makeWorkload({
        provider: 'OpenAI',
        model: 'gpt-6.3-astra',
        taskType: 'Code Generation',
        qualityRequirement: 'Critical',
      })
    );
    expect(blockedByQuality.downgradeRecommendation?.available).toBe(false);
    expect(blockedByQuality.routingBreakdown?.available).toBe(false);
  });

  it('computes 70/30 model routing split and Meterline 20% committed capacity without double-counting', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'OpenAI',
        model: 'gpt-6.3-astra',
        taskType: 'Chat',
        qualityRequirement: 'Balanced',
        repeatedPrefixPercent: '0',
        batchEligiblePercent: '50',
      })
    );

    const w = result.waterfall!;
    expect(w.onDemandBaselineUsd).toBe('48.00000000');
    expect(w.currentConfiguredUsd).toBe('36.00000000');
    expect(w.postRoutingUsd).toBe('13.95000000');
    expect(w.routingSavingsFromCurrentUsd).toBe('22.05000000');
    expect(w.committedCapacitySavingsUsd).toBe('2.79000000');
    expect(w.postCommittedCapacityUsd).toBe('11.16000000');

    const sumOfLevers = new Decimal(w.cachingAndBatchSavingsFromBaselineUsd!)
      .plus(new Decimal(w.routingSavingsFromCurrentUsd!))
      .plus(new Decimal(w.committedCapacitySavingsUsd!));
    expect(sumOfLevers.toFixed(8)).toBe(w.totalSavingsFromBaselineUsd);
    expect(new Decimal(w.totalOptimizationSavingsFromCurrentUsd!).lt(w.currentConfiguredUsd!)).toBe(true);
  });

  it('marks unavailable model pricing cleanly without inventing numbers', () => {
    const result = calculateWorkloadCost(
      makeWorkload({
        provider: 'Groq',
        model: 'llama-3.3-70b-versatile',
      })
    );

    expect(result.pricingStatus).toBe('unavailable');
    expect(result.inputCostUsd).toBeNull();
    expect(result.outputCostUsd).toBeNull();
    expect(result.totalCostUsd).toBeNull();
    expect(result.waterfall).toBeNull();
    expect(result.unavailableReason).toBeTruthy();
  });

  it('falls back to standard rates with warnings when caching or batch pricing is unavailable', () => {
    const unavailableCache = calculateWorkloadCost(
      makeWorkload({
        provider: 'Mistral',
        model: 'mistral-small-latest',
        repeatedPrefixPercent: '50',
      })
    );
    expect(unavailableCache.cachingApplied).toBe(false);
    expect(
      unavailableCache.warnings.some((w) =>
        w.includes('Prompt caching rate is unavailable')
      )
    ).toBe(true);

    const unavailableBatch = calculateWorkloadCost(
      makeWorkload({
        provider: 'OpenAI',
        model: 'gpt-4.1-mini',
        batchEligiblePercent: '50',
      })
    );
    expect(unavailableBatch.batchApplied).toBe(false);
    expect(
      unavailableBatch.warnings.some((w) =>
        w.includes('Batch pricing is unavailable')
      )
    ).toBe(true);
  });
});

describe('calculateAggregateCosts', () => {
  it('sums multiple priced workloads and waterfall savings without floating-point drift', () => {
    const lineA = makeWorkload({
      id: 'a',
      provider: 'OpenAI',
      model: 'gpt-6-luna',
    });
    const lineB = makeWorkload({
      id: 'b',
      provider: 'Google Gemini',
      model: 'gemini-2.5-flash-lite',
    });

    const summary = calculateAggregateCosts([lineA, lineB]);

    expect(summary.pricedWorkloadCount).toBe(2);
    expect(summary.unavailableWorkloadCount).toBe(0);
    expect(summary.hasPartialPricing).toBe(false);
    expect(summary.totalInputCostUsd).toBe('0.20000000');
    expect(summary.totalOutputCostUsd).toBe('0.90000000');
    expect(summary.totalMonthlyCostUsd).toBe('1.10000000');
    expect(summary.totalCommittedCapacitySavingsUsd).toBe('0.22000000');
    expect(summary.totalFinalOptimizedCostUsd).toBe('0.88000000');
  });

  it('flags partial pricing when mixing verified and unavailable models', () => {
    const verifiedLine = makeWorkload({
      id: 'v',
      provider: 'Groq',
      model: 'openai/gpt-oss-20b',
    });
    const unavailableLine = makeWorkload({
      id: 'u',
      provider: 'DeepSeek',
      model: 'deepseek-chat',
    });

    const summary = calculateAggregateCosts([verifiedLine, unavailableLine]);

    expect(summary.pricedWorkloadCount).toBe(1);
    expect(summary.unavailableWorkloadCount).toBe(1);
    expect(summary.hasPartialPricing).toBe(true);
    expect(summary.totalMonthlyCostUsd).toBe('0.53000000');
  });

  it('returns null totals when all workloads have unavailable pricing', () => {
    const unavailableLine = makeWorkload({
      id: 'u',
      provider: 'Groq',
      model: 'llama-3.1-8b-instant',
    });

    const summary = calculateAggregateCosts([unavailableLine]);

    expect(summary.pricedWorkloadCount).toBe(0);
    expect(summary.unavailableWorkloadCount).toBe(1);
    expect(summary.totalInputCostUsd).toBeNull();
    expect(summary.totalOutputCostUsd).toBeNull();
    expect(summary.totalMonthlyCostUsd).toBeNull();
    expect(summary.totalFinalOptimizedCostUsd).toBeNull();
  });
});

describe('formatUsd', () => {
  it('formats zero, sub-cent, standard, and unavailable amounts cleanly', () => {
    expect(formatUsd(null)).toBe('Unavailable');
    expect(formatUsd('0')).toBe('$0.00');
    expect(formatUsd('0.006')).toBe('$0.0060');
    expect(formatUsd('1234.5678')).toBe('$1,234.57');
  });
});
