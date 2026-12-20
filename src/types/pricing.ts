import type { CalculatorProvider, QualityRequirement, TaskType } from './index';

export type PricingAvailability = 'verified' | 'unavailable';

export type ModelTierCategory = 'flagship' | 'mid-tier' | 'smallest' | 'legacy';

export interface PromptCachingPricing {
  availability: PricingAvailability;
  /** Verified cache-read / cache-hit rate per 1M input tokens in USD (exact decimal string) */
  cacheReadPer1MTokensUsd: string | null;
  /** Verified cache-write rate per 1M input tokens in USD ('0' if provider does not charge separately) */
  cacheWritePer1MTokensUsd: string | null;
  /** Verified cache storage rate per 1M tokens per hour in USD ('0' if provider does not charge separately) */
  cacheStoragePer1MTokensPerHourUsd: string | null;
  notes: string;
}

export interface BatchPricing {
  availability: PricingAvailability;
  /** Verified batch API input price per 1M tokens in USD (exact decimal string) */
  inputPer1MTokensUsd: string | null;
  /** Verified batch API output price per 1M tokens in USD (exact decimal string) */
  outputPer1MTokensUsd: string | null;
  /** Whether provider stacks batch discounts on top of prompt caching discounts */
  stacksWithPromptCaching: boolean;
  notes: string;
}

export interface ModelPricingEntry {
  provider: CalculatorProvider;
  modelId: string;
  displayName: string;
  tier: ModelTierCategory;
  availability: PricingAvailability;
  unavailableReason?: string;
  /** Standard on-demand input price per 1M tokens in USD (exact decimal string) */
  inputPer1MTokensUsd: string | null;
  /** Standard on-demand output price per 1M tokens in USD (exact decimal string) */
  outputPer1MTokensUsd: string | null;
  promptCaching: PromptCachingPricing;
  batch: BatchPricing;
  verifiedAt: string | null;
  sourceUrl: string | null;
  notes?: string;
}

export interface ModelQualityProfile {
  provider: CalculatorProvider;
  modelId: string;
  tier: ModelTierCategory;
  /** Maximum verified QualityRequirement satisfied for each TaskType */
  taskQualityCeiling: Partial<Record<TaskType, QualityRequirement>>;
  benchmarkSummary: string;
  sourceUrl: string;
  verifiedAt: string;
}

export interface DowngradeRecommendation {
  available: boolean;
  targetModelId: string | null;
  targetModelDisplayName: string | null;
  targetMonthlyCostUsd: string | null;
  monthlySavingsUsd: string | null;
  reason: string;
  sourceUrl: string | null;
}

export interface RoutingBreakdown {
  available: boolean;
  primaryModelId: string;
  primarySharePercent: number;
  routedModelId: string | null;
  routedModelDisplayName: string | null;
  routedSharePercent: number;
  postRoutingCostUsd: string | null;
  incrementalSavingsUsd: string | null;
  reason: string;
}

export interface CommittedCapacityBreakdown {
  providerLabel: 'Meterline';
  discountPercent: number;
  eligibleResidualCostUsd: string | null;
  savingsUsd: string | null;
  postCommittedCostUsd: string | null;
}

export interface OptimizationWaterfall {
  onDemandBaselineUsd: string | null;
  currentConfiguredUsd: string | null;
  postRoutingUsd: string | null;
  postCommittedCapacityUsd: string | null;
  cachingAndBatchSavingsFromBaselineUsd: string | null;
  routingSavingsFromCurrentUsd: string | null;
  committedCapacitySavingsUsd: string | null;
  totalOptimizationSavingsFromCurrentUsd: string | null;
  totalSavingsFromBaselineUsd: string | null;
}

export interface WorkloadCostBreakdown {
  workloadId: string;
  workloadName: string;
  provider: CalculatorProvider;
  modelId: string;
  modelDisplayName: string;
  pricingStatus: PricingAvailability;
  unavailableReason?: string;
  /** Standard uncached, synchronous baseline input cost in USD */
  standardInputCostUsd: string | null;
  /** Standard uncached, synchronous baseline output cost in USD */
  standardOutputCostUsd: string | null;
  /** Standard uncached, synchronous baseline total cost in USD */
  standardTotalCostUsd: string | null;
  /** Current monthly input cost (uncached + cache read + cache write + cache storage + batch input) */
  inputCostUsd: string | null;
  /** Current monthly output cost (sync + batch output) */
  outputCostUsd: string | null;
  /** Current monthly total cost (input + output) */
  totalCostUsd: string | null;
  /** Itemized prompt caching cost components */
  cacheReadCostUsd: string | null;
  cacheWriteCostUsd: string | null;
  cacheStorageCostUsd: string | null;
  cachingApplied: boolean;
  batchApplied: boolean;
  downgradeRecommendation: DowngradeRecommendation | null;
  routingBreakdown: RoutingBreakdown | null;
  committedCapacity: CommittedCapacityBreakdown | null;
  waterfall: OptimizationWaterfall | null;
  warnings: string[];
  pricingSourceUrl: string | null;
  pricingVerifiedAt: string | null;
}

export interface AggregateCostSummary {
  totalInputCostUsd: string | null;
  totalOutputCostUsd: string | null;
  totalMonthlyCostUsd: string | null;
  totalStandardMonthlyCostUsd: string | null;
  totalCacheReadCostUsd: string | null;
  totalCacheWriteCostUsd: string | null;
  totalCacheStorageCostUsd: string | null;
  totalPostRoutingCostUsd: string | null;
  totalRoutingSavingsUsd: string | null;
  totalCommittedCapacitySavingsUsd: string | null;
  totalFinalOptimizedCostUsd: string | null;
  pricedWorkloadCount: number;
  unavailableWorkloadCount: number;
  hasPartialPricing: boolean;
  workloads: WorkloadCostBreakdown[];
  assumptions: string[];
}
