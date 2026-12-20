import {
  CALCULATOR_PROVIDERS,
  PROVIDER_MODELS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from '../data/workloadCatalog';
import type {
  WorkloadErrorsById,
  WorkloadFieldErrors,
  WorkloadLine,
  WorkloadLineMetrics,
  WorkloadSummaryStats,
} from '../types';

const MAX_MONTHLY_REQUESTS = 1_000_000_000;
const MAX_TOKENS_PER_REQUEST = 10_000_000;

function validatePositiveInteger(
  raw: string,
  fieldLabel: string,
  maxValue: number
): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return `${fieldLabel} is required.`;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return `${fieldLabel} must be a valid number.`;
  }

  if (!Number.isInteger(parsed)) {
    return `${fieldLabel} must be a whole number.`;
  }

  if (parsed < 1) {
    return `${fieldLabel} must be at least 1.`;
  }

  if (parsed > maxValue) {
    return `${fieldLabel} cannot exceed ${maxValue.toLocaleString()}.`;
  }

  return undefined;
}

function validatePercentage(raw: string, fieldLabel: string): string | undefined {
  const trimmed = raw.trim();
  if (!trimmed) {
    return `${fieldLabel} is required (enter 0 if none).`;
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || Number.isNaN(parsed)) {
    return `${fieldLabel} must be a valid number.`;
  }

  if (parsed < 0 || parsed > 100) {
    return `${fieldLabel} must be between 0 and 100.`;
  }

  return undefined;
}

export function validateWorkloadLine(line: WorkloadLine): WorkloadFieldErrors {
  const errors: WorkloadFieldErrors = {};

  const trimmedName = line.name.trim();
  if (!trimmedName) {
    errors.name = 'Workload name is required (e.g., Support Chat or Ticket Triage).';
  } else if (trimmedName.length > 80) {
    errors.name = 'Workload name must be 80 characters or fewer.';
  }

  if (!CALCULATOR_PROVIDERS.includes(line.provider)) {
    errors.provider = 'Select a supported AI provider.';
  } else {
    const allowedModels = PROVIDER_MODELS[line.provider].map((m) => m.id);
    if (!line.model || !allowedModels.includes(line.model)) {
      errors.model = `Select a valid ${line.provider} model.`;
    }
  }

  if (!TASK_TYPES.some((item) => item.value === line.taskType)) {
    errors.taskType = 'Select a valid task type.';
  }

  if (!QUALITY_REQUIREMENTS.some((item) => item.value === line.qualityRequirement)) {
    errors.qualityRequirement = 'Select a quality requirement.';
  }

  const requestsError = validatePositiveInteger(
    line.monthlyRequests,
    'Monthly requests',
    MAX_MONTHLY_REQUESTS
  );
  if (requestsError) {
    errors.monthlyRequests = requestsError;
  }

  const inputTokensError = validatePositiveInteger(
    line.avgInputTokens,
    'Average input tokens',
    MAX_TOKENS_PER_REQUEST
  );
  if (inputTokensError) {
    errors.avgInputTokens = inputTokensError;
  }

  const outputTokensError = validatePositiveInteger(
    line.avgOutputTokens,
    'Average output tokens',
    MAX_TOKENS_PER_REQUEST
  );
  if (outputTokensError) {
    errors.avgOutputTokens = outputTokensError;
  }

  const prefixError = validatePercentage(
    line.repeatedPrefixPercent,
    'Repeated input prefix %'
  );
  if (prefixError) {
    errors.repeatedPrefixPercent = prefixError;
  }

  const batchError = validatePercentage(
    line.batchEligiblePercent,
    'Batch-eligible request %'
  );
  if (batchError) {
    errors.batchEligiblePercent = batchError;
  }

  return errors;
}

export function validateAllWorkloads(lines: WorkloadLine[]): WorkloadErrorsById {
  const result: WorkloadErrorsById = {};
  for (const line of lines) {
    const lineErrors = validateWorkloadLine(line);
    if (Object.keys(lineErrors).length > 0) {
      result[line.id] = lineErrors;
    }
  }
  return result;
}

export function hasValidationErrors(errorsById: WorkloadErrorsById): boolean {
  return Object.values(errorsById).some(
    (lineErrors) => Object.keys(lineErrors).length > 0
  );
}

export function computeWorkloadSummary(lines: WorkloadLine[]): WorkloadSummaryStats {
  const validLines: WorkloadLineMetrics[] = [];

  for (const line of lines) {
    const errors = validateWorkloadLine(line);
    if (Object.keys(errors).length > 0) {
      continue;
    }

    const monthlyRequests = Number(line.monthlyRequests);
    const avgInputTokens = Number(line.avgInputTokens);
    const avgOutputTokens = Number(line.avgOutputTokens);
    const repeatedPrefixRatio = Number(line.repeatedPrefixPercent) / 100;
    const batchEligibleRatio = Number(line.batchEligiblePercent) / 100;

    const monthlyInputTokens = monthlyRequests * avgInputTokens;
    const monthlyOutputTokens = monthlyRequests * avgOutputTokens;

    validLines.push({
      id: line.id,
      name: line.name.trim(),
      provider: line.provider,
      model: line.model,
      taskType: line.taskType,
      qualityRequirement: line.qualityRequirement,
      monthlyRequests,
      monthlyInputTokens,
      monthlyOutputTokens,
      totalMonthlyTokens: monthlyInputTokens + monthlyOutputTokens,
      cacheablePrefixTokens: Math.round(monthlyInputTokens * repeatedPrefixRatio),
      batchEligibleRequests: Math.round(monthlyRequests * batchEligibleRatio),
    });
  }

  return validLines.reduce<WorkloadSummaryStats>(
    (acc, item) => ({
      totalWorkloads: acc.totalWorkloads + 1,
      totalMonthlyRequests: acc.totalMonthlyRequests + item.monthlyRequests,
      totalInputTokens: acc.totalInputTokens + item.monthlyInputTokens,
      totalOutputTokens: acc.totalOutputTokens + item.monthlyOutputTokens,
      totalTokens: acc.totalTokens + item.totalMonthlyTokens,
      totalCacheablePrefixTokens:
        acc.totalCacheablePrefixTokens + item.cacheablePrefixTokens,
      totalBatchEligibleRequests:
        acc.totalBatchEligibleRequests + item.batchEligibleRequests,
      lines: [...acc.lines, item],
    }),
    {
      totalWorkloads: 0,
      totalMonthlyRequests: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalTokens: 0,
      totalCacheablePrefixTokens: 0,
      totalBatchEligibleRequests: 0,
      lines: [],
    }
  );
}

export function formatNumber(value: number): string {
  return value.toLocaleString('en-US');
}
