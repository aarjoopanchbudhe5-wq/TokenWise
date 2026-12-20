import {
  AlertTriangle,
  ArrowDownRight,
  CheckCircle2,
  ChevronDown,
  DollarSign,
  GitBranch,
  Info,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import type { WorkloadSummaryStats } from '../../types';
import type { AggregateCostSummary } from '../../types/pricing';
import { formatUsd } from '../../utils/costEngine';
import { formatNumber } from '../../utils/workloadValidation';
import { Card } from '../ui/Card';

interface WorkloadSummaryPanelProps {
  summary: WorkloadSummaryStats;
  costSummary: AggregateCostSummary;
  totalConfiguredLines: number;
  hasErrors: boolean;
  isAnalyzed: boolean;
}

export function WorkloadSummaryPanel({
  summary,
  costSummary,
  totalConfiguredLines,
  hasErrors,
  isAnalyzed,
}: WorkloadSummaryPanelProps) {
  const [showAssumptions, setShowAssumptions] = useState(false);

  const hasCachingOverhead =
    (costSummary.totalCacheWriteCostUsd !== null &&
      Number(costSummary.totalCacheWriteCostUsd) > 0) ||
    (costSummary.totalCacheStorageCostUsd !== null &&
      Number(costSummary.totalCacheStorageCostUsd) > 0);

  return (
    <Card className="border-navy-700/90 bg-navy-900/95 p-5 sm:p-6 lg:sticky lg:top-24">
      <div className="flex items-center justify-between gap-3 border-b border-navy-800 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <DollarSign className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-white">
              Cost &amp; Optimization Summary
            </h2>
            <p className="text-xs text-slate-400">
              {summary.totalWorkloads} of {totalConfiguredLines} workload{' '}
              {totalConfiguredLines === 1 ? 'line' : 'lines'} valid
            </p>
          </div>
        </div>

        {isAnalyzed && !hasErrors && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Calculated
          </span>
        )}
      </div>

      {hasErrors && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            Totals below reflect currently valid workload lines. Fix highlighted fields
            to include every line.
          </span>
        </div>
      )}

      {costSummary.hasPartialPricing && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-500/35 bg-amber-500/10 p-3 text-xs text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            Partial cost total: excludes {costSummary.unavailableWorkloadCount}{' '}
            workload{' '}
            {costSummary.unavailableWorkloadCount === 1 ? 'line' : 'lines'} with
            unavailable pricing.
          </span>
        </div>
      )}

      {/* Current Monthly Cost Breakdown (Input, Output, Total + Caching Write/Storage) */}
      <div className="mt-5 rounded-xl border border-navy-700 bg-navy-950/80 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
            Current Monthly Cost
          </span>
          <span className="font-mono text-[11px] text-slate-400">USD / mo</span>
        </div>

        <p className="mt-1.5 font-mono text-2xl font-bold text-white">
          {formatUsd(costSummary.totalMonthlyCostUsd)}
        </p>

        <dl className="mt-3 grid grid-cols-2 gap-3 border-t border-navy-800 pt-3 text-xs">
          <div>
            <dt className="text-slate-400">Input Cost</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-emerald-300">
              {formatUsd(costSummary.totalInputCostUsd)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-400">Output Cost</dt>
            <dd className="mt-0.5 font-mono text-sm font-semibold text-emerald-300">
              {formatUsd(costSummary.totalOutputCostUsd)}
            </dd>
          </div>
        </dl>

        {hasCachingOverhead && (
          <div className="mt-2.5 space-y-1 border-t border-navy-800/80 pt-2 text-[11px] text-slate-400">
            <div className="flex justify-between">
              <span>Cache reads (95% hit)</span>
              <span className="font-mono text-slate-300">
                {formatUsd(costSummary.totalCacheReadCostUsd)}
              </span>
            </div>
            {Number(costSummary.totalCacheWriteCostUsd ?? '0') > 0 && (
              <div className="flex justify-between">
                <span>Cache writes (5% TTL refresh)</span>
                <span className="font-mono text-slate-300">
                  {formatUsd(costSummary.totalCacheWriteCostUsd)}
                </span>
              </div>
            )}
            {Number(costSummary.totalCacheStorageCostUsd ?? '0') > 0 && (
              <div className="flex justify-between">
                <span>Cache storage (720 hrs/mo)</span>
                <span className="font-mono text-slate-300">
                  {formatUsd(costSummary.totalCacheStorageCostUsd)}
                </span>
              </div>
            )}
          </div>
        )}

        {costSummary.totalStandardMonthlyCostUsd !== null &&
          costSummary.totalMonthlyCostUsd !== null &&
          costSummary.totalStandardMonthlyCostUsd !==
            costSummary.totalMonthlyCostUsd && (
            <p className="mt-2.5 border-t border-navy-800/80 pt-2 text-[11px] text-slate-400">
              Uncached on-demand baseline:{' '}
              <span className="font-mono text-slate-300">
                {formatUsd(costSummary.totalStandardMonthlyCostUsd)}
              </span>
            </p>
          )}
      </div>

      {/* Sequential Non-Double-Counting Optimization Waterfall */}
      {costSummary.totalFinalOptimizedCostUsd !== null && (
        <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/8 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Sequential Optimization Waterfall
            </span>
          </div>

          <div className="mt-3 space-y-2 text-xs">
            <div className="flex items-center justify-between text-slate-300">
              <span>1. Current Configured Spend</span>
              <span className="font-mono">
                {formatUsd(costSummary.totalMonthlyCostUsd)}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="inline-flex items-center gap-1">
                <GitBranch className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                2. Model Routing (70/30 split)
              </span>
              <span className="font-mono text-emerald-300">
                -{formatUsd(costSummary.totalRoutingSavingsUsd)}
              </span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                3. Meterline Committed (20% residual)
              </span>
              <span className="font-mono text-emerald-300">
                -{formatUsd(costSummary.totalCommittedCapacitySavingsUsd)}
              </span>
            </div>

            <div className="flex items-center justify-between border-t border-emerald-500/25 pt-2.5 font-semibold text-white">
              <span>Projected Optimized Cost</span>
              <span className="font-mono text-base text-emerald-400">
                {formatUsd(costSummary.totalFinalOptimizedCostUsd)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Aggregate Monthly Token Volume */}
      <dl className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-navy-800 bg-navy-950/70 p-3">
          <dt className="text-[11px] font-medium text-slate-400">
            Monthly Requests
          </dt>
          <dd className="mt-1 font-mono text-sm font-bold text-white">
            {formatNumber(summary.totalMonthlyRequests)}
          </dd>
        </div>

        <div className="rounded-xl border border-navy-800 bg-navy-950/70 p-3">
          <dt className="text-[11px] font-medium text-slate-400">
            Total Monthly Tokens
          </dt>
          <dd className="mt-1 font-mono text-sm font-bold text-emerald-400">
            {formatNumber(summary.totalTokens)}
          </dd>
        </div>
      </dl>

      {/* Per-Workload Breakdown */}
      {costSummary.workloads.length > 0 && (
        <div className="mt-5 border-t border-navy-800 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Per-Workload Breakdown
          </p>
          <ul className="mt-3 space-y-3">
            {costSummary.workloads.map((item) => (
              <li
                key={item.workloadId}
                className="rounded-xl border border-navy-800 bg-navy-950/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-white">
                    {item.workloadName}
                  </span>
                  <span
                    className={`shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                      item.pricingStatus === 'verified'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}
                  >
                    {item.pricingStatus === 'verified'
                      ? formatUsd(item.totalCostUsd)
                      : 'Unavailable'}
                  </span>
                </div>

                <p className="mt-1 text-[11px] text-slate-400">
                  {item.provider} / {item.modelDisplayName}
                </p>

                {item.pricingStatus === 'verified' ? (
                  <>
                    <div className="mt-2.5 grid grid-cols-2 gap-2 border-t border-navy-800/80 pt-2 text-[11px]">
                      <div>
                        <span className="text-slate-400">Input: </span>
                        <span className="font-mono text-slate-200">
                          {formatUsd(item.inputCostUsd)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Output: </span>
                        <span className="font-mono text-slate-200">
                          {formatUsd(item.outputCostUsd)}
                        </span>
                      </div>
                    </div>

                    {item.downgradeRecommendation?.available && (
                      <div className="mt-2.5 rounded-lg border border-emerald-500/25 bg-emerald-500/8 p-2 text-[11px]">
                        <p className="flex items-center gap-1 font-medium text-emerald-300">
                          <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          Task-eligible downgrade:{' '}
                          {item.downgradeRecommendation.targetModelDisplayName} (
                          {formatUsd(
                            item.downgradeRecommendation.targetMonthlyCostUsd
                          )}
                          /mo)
                        </p>
                        <p className="mt-0.5 text-slate-400">
                          {item.downgradeRecommendation.reason}
                        </p>
                      </div>
                    )}

                    {item.routingBreakdown?.available && (
                      <p className="mt-2 text-[11px] text-slate-300">
                        <span className="text-emerald-400">Routing (70/30):</span>{' '}
                        {formatUsd(item.routingBreakdown.postRoutingCostUsd)}/mo
                      </p>
                    )}

                    {item.committedCapacity && (
                      <p className="mt-1 text-[11px] text-slate-300">
                        <span className="text-emerald-400">
                          After Meterline (20%):
                        </span>{' '}
                        {formatUsd(item.committedCapacity.postCommittedCostUsd)}/mo
                      </p>
                    )}
                  </>
                ) : (
                  <p className="mt-2 text-[11px] leading-relaxed text-amber-300/90">
                    {item.unavailableReason}
                  </p>
                )}

                {item.warnings.length > 0 && (
                  <ul className="mt-2 space-y-1 border-t border-navy-800/70 pt-2">
                    {item.warnings.map((warning) => (
                      <li
                        key={warning}
                        className="text-[11px] leading-relaxed text-slate-400"
                      >
                        &bull; {warning}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Calculation Assumptions Accordion */}
      <div className="mt-5 border-t border-navy-800 pt-4">
        <button
          type="button"
          onClick={() => setShowAssumptions((prev) => !prev)}
          aria-expanded={showAssumptions}
          className="flex w-full items-center justify-between gap-2 text-left text-xs font-medium text-slate-300 transition-colors cursor-pointer hover:text-emerald-400"
        >
          <span className="inline-flex items-center gap-1.5">
            <Info className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            Calculation Assumptions &amp; Scope
          </span>
          <ChevronDown
            className={`h-4 w-4 transition-transform ${
              showAssumptions ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {showAssumptions && (
          <ul className="mt-3 space-y-2 rounded-xl border border-navy-800 bg-navy-950/75 p-3 text-[11px] leading-relaxed text-slate-400">
            {costSummary.assumptions.map((assumption) => (
              <li key={assumption}>&bull; {assumption}</li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  );
}
