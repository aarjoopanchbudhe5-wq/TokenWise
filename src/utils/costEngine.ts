import Decimal from 'decimal.js';
import { getModelPricing, MODEL_PRICING_CATALOG } from '../data/modelPricing';
import {
  meetsTaskQualityRequirement,
  MODEL_QUALITY_PROFILES,
} from '../data/modelQualityTiers';
import type { WorkloadLine } from '../types';
import type {
  AggregateCostSummary,
  CommittedCapacityBreakdown,
  DowngradeRecommendation,
  ModelPricingEntry,
  OptimizationWaterfall,
  RoutingBreakdown,
  WorkloadCostBreakdown,
} from '../types/pricing';
import { validateWorkloadLine } from './workloadValidation';

const ZERO = new Decimal(0);
const ONE = new Decimal(1);
const HUNDRED = new Decimal(100);
const ONE_MILLION = new Decimal(1_000_000);

/**
 * Explicit deterministic steady-state assumptions:
 * - 95% cache hit ratio on repeated prefixes (5% warm-up / TTL refresh writes)
 * - 720 hours/month (30d x 24h) active cache storage when provider bills hourly storage
 * - 70% routed / 30% primary traffic split for model routing
 * - Flat 20% Meterline committed capacity discount applied ONLY to post-routing residual spend
 */
export const ASSUMED_CACHE_HIT_RATIO = new Decimal('0.95');
export const ASSUMED_CACHE_WRITE_RATIO = ONE.minus(ASSUMED_CACHE_HIT_RATIO);
export const ASSUMED_CACHE_STORAGE_HOURS_PER_MONTH = new Decimal('720');
export const ASSUMED_ROUTING_PRIMARY_PERCENT = 30;
export const ASSUMED_ROUTING_TARGET_PERCENT = 70;
export const METERLINE_COMMITTED_CAPACITY_DISCOUNT_PERCENT = 20;

export const COST_ENGINE_ASSUMPTIONS: string[] = [
  'All calculations use decimal-safe arbitrary-precision arithmetic (decimal.js) to eliminate IEEE-754 floating-point drift.',
  'Pricing data uses official provider documentation only; unverified models or third-party rates are marked unavailable.',
  'Prompt caching assumes a 95% cache-hit / 5% cache-write ratio on repeated input prefixes. Where providers charge explicit cache-write rates (e.g., Anthropic 1.25x 5-min TTL) or hourly storage (Gemini $0.50–$1.00/1M/hr over 720 hrs/mo), those costs are itemized and included.',
  'Batch-Eligible Requests (%) apply verified Batch API rates only when the selected model has verified batch pricing.',
  'Provider stacking rules are enforced: Anthropic stacks 50% batch discounts with prompt caching; OpenAI, Google Gemini, Mistral, and Groq apply batch pricing without stacking cache discounts on batch traffic.',
  'Model downgrade recommendations only consider active (non-legacy) verified models within the same provider whose documented task-specific quality tier meets or exceeds the selected Quality Requirement.',
  'Model routing assumes a 70% routed / 30% primary traffic split between the lowest-cost eligible task model and the current model.',
  'Meterline Committed Capacity applies an assumed flat 20% discount strictly to the post-caching, post-batch, post-routing residual spend—never to the unoptimized baseline—to prevent double-counting.',
];

interface BaseModelComputation {
  standardInputCost: Decimal;
  standardOutputCost: Decimal;
  standardTotalCost: Decimal;
  inputCost: Decimal;
  outputCost: Decimal;
  totalCost: Decimal;
  cacheReadCost: Decimal;
  cacheWriteCost: Decimal;
  cacheStorageCost: Decimal;
  cachingApplied: boolean;
  batchApplied: boolean;
  warnings: string[];
}

function computeModelCostNumbers(
  line: WorkloadLine,
  pricing: ModelPricingEntry
): BaseModelComputation {
  const monthlyRequests = new Decimal(line.monthlyRequests.trim());
  const avgInputTokens = new Decimal(line.avgInputTokens.trim());
  const avgOutputTokens = new Decimal(line.avgOutputTokens.trim());
  const cacheShare = new Decimal(line.repeatedPrefixPercent.trim()).div(HUNDRED);
  const batchShare = new Decimal(line.batchEligiblePercent.trim()).div(HUNDRED);

  const baseInputRate = new Decimal(pricing.inputPer1MTokensUsd!);
  const baseOutputRate = new Decimal(pricing.outputPer1MTokensUsd!);

  const totalInputTokensM = monthlyRequests.mul(avgInputTokens).div(ONE_MILLION);
  const totalOutputTokensM = monthlyRequests.mul(avgOutputTokens).div(ONE_MILLION);

  const standardInputCost = totalInputTokensM.mul(baseInputRate);
  const standardOutputCost = totalOutputTokensM.mul(baseOutputRate);
  const standardTotalCost = standardInputCost.plus(standardOutputCost);

  const warnings: string[] = [];
  if (pricing.notes) {
    warnings.push(pricing.notes);
  }

  const canApplyCaching =
    cacheShare.gt(ZERO) &&
    pricing.promptCaching.availability === 'verified' &&
    pricing.promptCaching.cacheReadPer1MTokensUsd !== null;

  const canApplyBatch =
    batchShare.gt(ZERO) &&
    pricing.batch.availability === 'verified' &&
    pricing.batch.inputPer1MTokensUsd !== null &&
    pricing.batch.outputPer1MTokensUsd !== null;

  if (cacheShare.gt(ZERO) && pricing.promptCaching.availability !== 'verified') {
    warnings.push(
      `Prompt caching rate is unavailable for ${pricing.displayName}; repeated input prefix (${line.repeatedPrefixPercent}%) is billed at standard input rate.`
    );
  }

  if (batchShare.gt(ZERO) && pricing.batch.availability !== 'verified') {
    warnings.push(
      `Batch pricing is unavailable for ${pricing.displayName}; batch-eligible requests (${line.batchEligiblePercent}%) are billed at on-demand rates.`
    );
  }

  if (canApplyBatch && canApplyCaching && !pricing.batch.stacksWithPromptCaching) {
    warnings.push(
      `${pricing.provider} does not stack prompt caching discounts with Batch API pricing; batch-eligible traffic uses batch rates.`
    );
  }

  const effectiveBatchShare = canApplyBatch ? batchShare : ZERO;
  const syncShare = ONE.minus(effectiveBatchShare);

  const effectiveCacheShare = canApplyCaching ? cacheShare : ZERO;
  const uncachedShare = ONE.minus(effectiveCacheShare);

  // Output token cost (synchronous vs batch)
  const syncOutputCost = totalOutputTokensM.mul(syncShare).mul(baseOutputRate);
  const batchOutputRate = canApplyBatch
    ? new Decimal(pricing.batch.outputPer1MTokensUsd!)
    : baseOutputRate;
  const batchOutputCost = totalOutputTokensM
    .mul(effectiveBatchShare)
    .mul(batchOutputRate);
  const adjustedOutputCost = syncOutputCost.plus(batchOutputCost);

  // Input token cost (uncached + cache reads + cache writes + cache storage + batch)
  const cacheReadRate = canApplyCaching
    ? new Decimal(pricing.promptCaching.cacheReadPer1MTokensUsd!)
    : baseInputRate;

  const explicitCacheWriteRate =
    canApplyCaching && pricing.promptCaching.cacheWritePer1MTokensUsd !== null
      ? new Decimal(pricing.promptCaching.cacheWritePer1MTokensUsd)
      : ZERO;
  const hasExplicitWriteCharge = explicitCacheWriteRate.gt(ZERO);

  // If provider has no separate write surcharge ('0'), 5% cold/refresh misses pay standard input rate
  const syncWriteRate = hasExplicitWriteCharge
    ? explicitCacheWriteRate
    : baseInputRate;

  const syncUncachedInputCost = totalInputTokensM
    .mul(syncShare)
    .mul(uncachedShare)
    .mul(baseInputRate);

  const syncPrefixTokensM = totalInputTokensM
    .mul(syncShare)
    .mul(effectiveCacheShare);

  const syncCacheReadCost = canApplyCaching
    ? syncPrefixTokensM.mul(ASSUMED_CACHE_HIT_RATIO).mul(cacheReadRate)
    : ZERO;

  const syncCacheMissOrWriteCost = canApplyCaching
    ? syncPrefixTokensM.mul(ASSUMED_CACHE_WRITE_RATIO).mul(syncWriteRate)
    : ZERO;

  const syncExplicitWriteCost =
    canApplyCaching && hasExplicitWriteCharge ? syncCacheMissOrWriteCost : ZERO;

  const batchInputRate = canApplyBatch
    ? new Decimal(pricing.batch.inputPer1MTokensUsd!)
    : baseInputRate;

  let batchUncachedAndNoStackInputCost = ZERO;
  let batchCacheReadCost = ZERO;
  let batchExplicitWriteCost = ZERO;

  if (canApplyBatch) {
    if (canApplyCaching && pricing.batch.stacksWithPromptCaching) {
      const batchDiscountFactor = batchInputRate.div(baseInputRate);
      const stackedBatchCacheRate = cacheReadRate.mul(batchDiscountFactor);
      const stackedBatchWriteRate = syncWriteRate.mul(batchDiscountFactor);

      const batchUncachedCost = totalInputTokensM
        .mul(effectiveBatchShare)
        .mul(uncachedShare)
        .mul(batchInputRate);

      const batchPrefixTokensM = totalInputTokensM
        .mul(effectiveBatchShare)
        .mul(effectiveCacheShare);

      batchCacheReadCost = batchPrefixTokensM
        .mul(ASSUMED_CACHE_HIT_RATIO)
        .mul(stackedBatchCacheRate);

      const batchMissOrWriteCost = batchPrefixTokensM
        .mul(ASSUMED_CACHE_WRITE_RATIO)
        .mul(stackedBatchWriteRate);

      batchUncachedAndNoStackInputCost = hasExplicitWriteCharge
        ? batchUncachedCost
        : batchUncachedCost.plus(batchMissOrWriteCost);

      batchExplicitWriteCost = hasExplicitWriteCharge
        ? batchMissOrWriteCost
        : ZERO;
    } else {
      batchUncachedAndNoStackInputCost = totalInputTokensM
        .mul(effectiveBatchShare)
        .mul(batchInputRate);
    }
  }

  // Monthly cache storage fee (e.g., Google Gemini per 1M tokens/hour)
  const storageHourlyRate =
    canApplyCaching &&
    pricing.promptCaching.cacheStoragePer1MTokensPerHourUsd !== null
      ? new Decimal(pricing.promptCaching.cacheStoragePer1MTokensPerHourUsd)
      : ZERO;

  const activeCachedPrefixSizeM = avgInputTokens
    .mul(effectiveCacheShare)
    .div(ONE_MILLION);

  const cacheStorageCost =
    canApplyCaching && storageHourlyRate.gt(ZERO)
      ? activeCachedPrefixSizeM
          .mul(ASSUMED_CACHE_STORAGE_HOURS_PER_MONTH)
          .mul(storageHourlyRate)
      : ZERO;

  const totalCacheReadCost = syncCacheReadCost.plus(batchCacheReadCost);
  const totalCacheWriteCost = syncExplicitWriteCost.plus(batchExplicitWriteCost);

  const syncNonHitWarmupCost = hasExplicitWriteCharge
    ? ZERO
    : syncCacheMissOrWriteCost;

  const adjustedInputCost = syncUncachedInputCost
    .plus(syncNonHitWarmupCost)
    .plus(totalCacheReadCost)
    .plus(totalCacheWriteCost)
    .plus(cacheStorageCost)
    .plus(batchUncachedAndNoStackInputCost);

  const adjustedTotalCost = adjustedInputCost.plus(adjustedOutputCost);

  const cachingApplied =
    canApplyCaching &&
    (syncShare.gt(ZERO) ||
      (canApplyBatch && pricing.batch.stacksWithPromptCaching));

  return {
    standardInputCost,
    standardOutputCost,
    standardTotalCost,
    inputCost: adjustedInputCost,
    outputCost: adjustedOutputCost,
    totalCost: adjustedTotalCost,
    cacheReadCost: totalCacheReadCost,
    cacheWriteCost: totalCacheWriteCost,
    cacheStorageCost,
    cachingApplied,
    batchApplied: canApplyBatch,
    warnings,
  };
}

function evaluateDowngradeAndRouting(
  line: WorkloadLine,
  currentPricing: ModelPricingEntry,
  currentComputed: BaseModelComputation,
  useCustomPricingOverride: boolean
): {
  downgradeRecommendation: DowngradeRecommendation;
  routingBreakdown: RoutingBreakdown;
  postRoutingCost: Decimal;
} {
  const currentTotal = currentComputed.totalCost;

  if (useCustomPricingOverride) {
    return {
      downgradeRecommendation: {
        available: false,
        targetModelId: null,
        targetModelDisplayName: null,
        targetMonthlyCostUsd: null,
        monthlySavingsUsd: null,
        reason: 'Downgrade lookup skipped for custom pricing override.',
        sourceUrl: null,
      },
      routingBreakdown: {
        available: false,
        primaryModelId: line.model,
        primarySharePercent: 100,
        routedModelId: null,
        routedModelDisplayName: null,
        routedSharePercent: 0,
        postRoutingCostUsd: currentTotal.toFixed(8),
        incrementalSavingsUsd: ZERO.toFixed(8),
        reason: 'Routing skipped for custom pricing override.',
      },
      postRoutingCost: currentTotal,
    };
  }

  const providerCatalog = MODEL_PRICING_CATALOG[line.provider] ?? {};
  let bestCandidate: {
    entry: ModelPricingEntry;
    cost: Decimal;
    sourceUrl: string | null;
  } | null = null;

  for (const candidate of Object.values(providerCatalog)) {
    if (candidate.modelId === line.model) continue;
    if (candidate.tier === 'legacy') continue;
    if (
      candidate.availability !== 'verified' ||
      candidate.inputPer1MTokensUsd === null ||
      candidate.outputPer1MTokensUsd === null
    ) {
      continue;
    }

    if (
      !meetsTaskQualityRequirement(
        line.provider,
        candidate.modelId,
        line.taskType,
        line.qualityRequirement
      )
    ) {
      continue;
    }

    const candidateComputed = computeModelCostNumbers(
      { ...line, model: candidate.modelId },
      candidate
    );

    if (candidateComputed.totalCost.lt(currentTotal)) {
      if (!bestCandidate || candidateComputed.totalCost.lt(bestCandidate.cost)) {
        const qualityProfile =
          MODEL_QUALITY_PROFILES[line.provider]?.[candidate.modelId];
        bestCandidate = {
          entry: candidate,
          cost: candidateComputed.totalCost,
          sourceUrl: qualityProfile?.sourceUrl ?? candidate.sourceUrl,
        };
      }
    }
  }

  if (!bestCandidate) {
    return {
      downgradeRecommendation: {
        available: false,
        targetModelId: null,
        targetModelDisplayName: null,
        targetMonthlyCostUsd: null,
        monthlySavingsUsd: null,
        reason: `No lower-cost verified model in ${line.provider} meets the ${line.qualityRequirement} quality tier for ${line.taskType}.`,
        sourceUrl: null,
      },
      routingBreakdown: {
        available: false,
        primaryModelId: line.model,
        primarySharePercent: 100,
        routedModelId: null,
        routedModelDisplayName: null,
        routedSharePercent: 0,
        postRoutingCostUsd: currentTotal.toFixed(8),
        incrementalSavingsUsd: ZERO.toFixed(8),
        reason: `No lower-cost task-eligible routing target available for ${line.qualityRequirement} ${line.taskType}.`,
      },
      postRoutingCost: currentTotal,
    };
  }

  const fullDowngradeSavings = currentTotal.minus(bestCandidate.cost);

  const primaryShare = new Decimal(ASSUMED_ROUTING_PRIMARY_PERCENT).div(HUNDRED);
  const routedShare = new Decimal(ASSUMED_ROUTING_TARGET_PERCENT).div(HUNDRED);
  const postRoutingCost = currentTotal
    .mul(primaryShare)
    .plus(bestCandidate.cost.mul(routedShare));
  const routingIncrementalSavings = currentTotal.minus(postRoutingCost);

  const qualityProfile =
    MODEL_QUALITY_PROFILES[line.provider]?.[bestCandidate.entry.modelId];

  return {
    downgradeRecommendation: {
      available: true,
      targetModelId: bestCandidate.entry.modelId,
      targetModelDisplayName: bestCandidate.entry.displayName,
      targetMonthlyCostUsd: bestCandidate.cost.toFixed(8),
      monthlySavingsUsd: fullDowngradeSavings.toFixed(8),
      reason: `Meets ${line.qualityRequirement} quality tier for ${line.taskType} (${qualityProfile?.benchmarkSummary ?? currentPricing.displayName}).`,
      sourceUrl: bestCandidate.sourceUrl,
    },
    routingBreakdown: {
      available: true,
      primaryModelId: line.model,
      primarySharePercent: ASSUMED_ROUTING_PRIMARY_PERCENT,
      routedModelId: bestCandidate.entry.modelId,
      routedModelDisplayName: bestCandidate.entry.displayName,
      routedSharePercent: ASSUMED_ROUTING_TARGET_PERCENT,
      postRoutingCostUsd: postRoutingCost.toFixed(8),
      incrementalSavingsUsd: routingIncrementalSavings.toFixed(8),
      reason: `Routes ${ASSUMED_ROUTING_TARGET_PERCENT}% of traffic to ${bestCandidate.entry.displayName} while retaining ${ASSUMED_ROUTING_PRIMARY_PERCENT}% on ${currentPricing.displayName}.`,
    },
    postRoutingCost,
  };
}

/**
 * Pure deterministic cost calculation for a single validated workload line.
 * Computes current cost (with complete prompt caching write/storage + batch),
 * task-eligible model downgrade recommendation, 70/30 model routing, and
 * Meterline 20% committed capacity discount in a sequential non-double-counting waterfall.
 */
export function calculateWorkloadCost(
  line: WorkloadLine,
  pricingOverride?: ModelPricingEntry | null
): WorkloadCostBreakdown {
  const hasPricingOverride = pricingOverride !== undefined;
  const pricing = hasPricingOverride
    ? pricingOverride
    : getModelPricing(line.provider, line.model);

  const lineErrors = validateWorkloadLine(line);
  if (Object.keys(lineErrors).length > 0) {
    return {
      workloadId: line.id,
      workloadName: line.name.trim() || 'Unnamed Workload',
      provider: line.provider,
      modelId: line.model,
      modelDisplayName: pricing?.displayName ?? line.model,
      pricingStatus: 'unavailable',
      unavailableReason: 'Workload input contains validation errors.',
      standardInputCostUsd: null,
      standardOutputCostUsd: null,
      standardTotalCostUsd: null,
      inputCostUsd: null,
      outputCostUsd: null,
      totalCostUsd: null,
      cacheReadCostUsd: null,
      cacheWriteCostUsd: null,
      cacheStorageCostUsd: null,
      cachingApplied: false,
      batchApplied: false,
      downgradeRecommendation: null,
      routingBreakdown: null,
      committedCapacity: null,
      waterfall: null,
      warnings: [],
      pricingSourceUrl: pricing?.sourceUrl ?? null,
      pricingVerifiedAt: pricing?.verifiedAt ?? null,
    };
  }

  if (
    !pricing ||
    pricing.availability !== 'verified' ||
    pricing.inputPer1MTokensUsd === null ||
    pricing.outputPer1MTokensUsd === null
  ) {
    return {
      workloadId: line.id,
      workloadName: line.name.trim(),
      provider: line.provider,
      modelId: line.model,
      modelDisplayName: pricing?.displayName ?? line.model,
      pricingStatus: 'unavailable',
      unavailableReason:
        pricing?.unavailableReason ??
        `Verified pricing is not available for ${line.provider} (${line.model}).`,
      standardInputCostUsd: null,
      standardOutputCostUsd: null,
      standardTotalCostUsd: null,
      inputCostUsd: null,
      outputCostUsd: null,
      totalCostUsd: null,
      cacheReadCostUsd: null,
      cacheWriteCostUsd: null,
      cacheStorageCostUsd: null,
      cachingApplied: false,
      batchApplied: false,
      downgradeRecommendation: null,
      routingBreakdown: null,
      committedCapacity: null,
      waterfall: null,
      warnings: [],
      pricingSourceUrl: pricing?.sourceUrl ?? null,
      pricingVerifiedAt: pricing?.verifiedAt ?? null,
    };
  }

  const computed = computeModelCostNumbers(line, pricing);

  const { downgradeRecommendation, routingBreakdown, postRoutingCost } =
    evaluateDowngradeAndRouting(line, pricing, computed, hasPricingOverride);

  // Meterline committed capacity: flat 20% discount applied strictly to post-routing residual spend
  const committedRate = new Decimal(
    METERLINE_COMMITTED_CAPACITY_DISCOUNT_PERCENT
  ).div(HUNDRED);
  const committedSavings = postRoutingCost.mul(committedRate);
  const postCommittedCost = postRoutingCost.minus(committedSavings);

  const committedCapacity: CommittedCapacityBreakdown = {
    providerLabel: 'Meterline',
    discountPercent: METERLINE_COMMITTED_CAPACITY_DISCOUNT_PERCENT,
    eligibleResidualCostUsd: postRoutingCost.toFixed(8),
    savingsUsd: committedSavings.toFixed(8),
    postCommittedCostUsd: postCommittedCost.toFixed(8),
  };

  const cachingAndBatchSavingsFromBaseline = computed.standardTotalCost.minus(
    computed.totalCost
  );
  const routingSavingsFromCurrent = computed.totalCost.minus(postRoutingCost);
  const totalOptimizationSavingsFromCurrent =
    computed.totalCost.minus(postCommittedCost);
  const totalSavingsFromBaseline =
    computed.standardTotalCost.minus(postCommittedCost);

  const waterfall: OptimizationWaterfall = {
    onDemandBaselineUsd: computed.standardTotalCost.toFixed(8),
    currentConfiguredUsd: computed.totalCost.toFixed(8),
    postRoutingUsd: postRoutingCost.toFixed(8),
    postCommittedCapacityUsd: postCommittedCost.toFixed(8),
    cachingAndBatchSavingsFromBaselineUsd:
      cachingAndBatchSavingsFromBaseline.toFixed(8),
    routingSavingsFromCurrentUsd: routingSavingsFromCurrent.toFixed(8),
    committedCapacitySavingsUsd: committedSavings.toFixed(8),
    totalOptimizationSavingsFromCurrentUsd:
      totalOptimizationSavingsFromCurrent.toFixed(8),
    totalSavingsFromBaselineUsd: totalSavingsFromBaseline.toFixed(8),
  };

  return {
    workloadId: line.id,
    workloadName: line.name.trim(),
    provider: line.provider,
    modelId: line.model,
    modelDisplayName: pricing.displayName,
    pricingStatus: 'verified',
    standardInputCostUsd: computed.standardInputCost.toFixed(8),
    standardOutputCostUsd: computed.standardOutputCost.toFixed(8),
    standardTotalCostUsd: computed.standardTotalCost.toFixed(8),
    inputCostUsd: computed.inputCost.toFixed(8),
    outputCostUsd: computed.outputCost.toFixed(8),
    totalCostUsd: computed.totalCost.toFixed(8),
    cacheReadCostUsd: computed.cacheReadCost.toFixed(8),
    cacheWriteCostUsd: computed.cacheWriteCost.toFixed(8),
    cacheStorageCostUsd: computed.cacheStorageCost.toFixed(8),
    cachingApplied: computed.cachingApplied,
    batchApplied: computed.batchApplied,
    downgradeRecommendation,
    routingBreakdown,
    committedCapacity,
    waterfall,
    warnings: computed.warnings,
    pricingSourceUrl: pricing.sourceUrl,
    pricingVerifiedAt: pricing.verifiedAt,
  };
}

/**
 * Aggregates deterministic monthly costs and sequential optimization waterfall totals
 * across multiple workload lines without double-counting.
 */
export function calculateAggregateCosts(
  lines: WorkloadLine[],
  pricingResolver?: (line: WorkloadLine) => ModelPricingEntry | null
): AggregateCostSummary {
  const breakdowns = lines.map((line) =>
    calculateWorkloadCost(line, pricingResolver ? pricingResolver(line) : undefined)
  );

  let totalInput = ZERO;
  let totalOutput = ZERO;
  let totalStandard = ZERO;
  let totalCacheRead = ZERO;
  let totalCacheWrite = ZERO;
  let totalCacheStorage = ZERO;
  let totalPostRouting = ZERO;
  let totalRoutingSavings = ZERO;
  let totalCommittedSavings = ZERO;
  let totalFinalOptimized = ZERO;
  let pricedWorkloadCount = 0;
  let unavailableWorkloadCount = 0;

  for (const item of breakdowns) {
    if (
      item.pricingStatus === 'verified' &&
      item.inputCostUsd !== null &&
      item.outputCostUsd !== null &&
      item.standardTotalCostUsd !== null &&
      item.waterfall !== null
    ) {
      totalInput = totalInput.plus(new Decimal(item.inputCostUsd));
      totalOutput = totalOutput.plus(new Decimal(item.outputCostUsd));
      totalStandard = totalStandard.plus(new Decimal(item.standardTotalCostUsd));
      totalCacheRead = totalCacheRead.plus(
        new Decimal(item.cacheReadCostUsd ?? '0')
      );
      totalCacheWrite = totalCacheWrite.plus(
        new Decimal(item.cacheWriteCostUsd ?? '0')
      );
      totalCacheStorage = totalCacheStorage.plus(
        new Decimal(item.cacheStorageCostUsd ?? '0')
      );
      totalPostRouting = totalPostRouting.plus(
        new Decimal(item.waterfall.postRoutingUsd ?? '0')
      );
      totalRoutingSavings = totalRoutingSavings.plus(
        new Decimal(item.waterfall.routingSavingsFromCurrentUsd ?? '0')
      );
      totalCommittedSavings = totalCommittedSavings.plus(
        new Decimal(item.waterfall.committedCapacitySavingsUsd ?? '0')
      );
      totalFinalOptimized = totalFinalOptimized.plus(
        new Decimal(item.waterfall.postCommittedCapacityUsd ?? '0')
      );
      pricedWorkloadCount += 1;
    } else {
      unavailableWorkloadCount += 1;
    }
  }

  const totalCost = totalInput.plus(totalOutput);

  return {
    totalInputCostUsd: pricedWorkloadCount > 0 ? totalInput.toFixed(8) : null,
    totalOutputCostUsd: pricedWorkloadCount > 0 ? totalOutput.toFixed(8) : null,
    totalMonthlyCostUsd: pricedWorkloadCount > 0 ? totalCost.toFixed(8) : null,
    totalStandardMonthlyCostUsd:
      pricedWorkloadCount > 0 ? totalStandard.toFixed(8) : null,
    totalCacheReadCostUsd:
      pricedWorkloadCount > 0 ? totalCacheRead.toFixed(8) : null,
    totalCacheWriteCostUsd:
      pricedWorkloadCount > 0 ? totalCacheWrite.toFixed(8) : null,
    totalCacheStorageCostUsd:
      pricedWorkloadCount > 0 ? totalCacheStorage.toFixed(8) : null,
    totalPostRoutingCostUsd:
      pricedWorkloadCount > 0 ? totalPostRouting.toFixed(8) : null,
    totalRoutingSavingsUsd:
      pricedWorkloadCount > 0 ? totalRoutingSavings.toFixed(8) : null,
    totalCommittedCapacitySavingsUsd:
      pricedWorkloadCount > 0 ? totalCommittedSavings.toFixed(8) : null,
    totalFinalOptimizedCostUsd:
      pricedWorkloadCount > 0 ? totalFinalOptimized.toFixed(8) : null,
    pricedWorkloadCount,
    unavailableWorkloadCount,
    hasPartialPricing:
      pricedWorkloadCount > 0 && unavailableWorkloadCount > 0,
    workloads: breakdowns,
    assumptions: COST_ENGINE_ASSUMPTIONS,
  };
}

/**
 * Formats an exact USD decimal string for display without mutating precision.
 */
export function formatUsd(usdString: string | null): string {
  if (usdString === null) return 'Unavailable';
  const value = new Decimal(usdString);
  if (value.isZero()) return '$0.00';

  if (value.abs().lt(new Decimal('0.01'))) {
    return `$${value.toDecimalPlaces(4, Decimal.ROUND_HALF_UP).toFixed(4)}`;
  }

  const rounded = value.toDecimalPlaces(2, Decimal.ROUND_HALF_UP);
  const [intPart, decPart = '00'] = rounded.toFixed(2).split('.');
  const formattedInt = Number(intPart).toLocaleString('en-US');
  return `$${formattedInt}.${decPart}`;
}
