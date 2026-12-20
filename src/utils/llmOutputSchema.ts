
import {
  CALCULATOR_PROVIDERS,
  PROVIDER_MODELS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from '../data/workloadCatalog.js';

import type {
  CalculatorProvider,
  QualityRequirement,
  TaskType,
  WorkloadLine,
} from '../types/index.js';

export interface LlmWorkloadExtractionOutput {
  workloads: WorkloadLine[];
  assumptionsUsed: string[];
}

export type SchemaValidationResult<T> =
  | { valid: true; data: T; errors: [] }
  | { valid: false; data: null; errors: string[] };

const FORBIDDEN_PRICING_KEYS = new Set([
  'price',
  'cost',
  'costUsd',
  'monthlyCost',
  'monthlyCostUsd',
  'inputPrice',
  'outputPrice',
  'inputCost',
  'outputCost',
  'inputCostUsd',
  'outputCostUsd',
  'inputPer1MTokensUsd',
  'outputPer1MTokensUsd',
  'estimatedMonthlyCostUsd',
  'totalCostUsd',
  'totalMonthlyCostUsd',
  'savings',
  'savingsUsd',
  'savingsPercent',
  'discountPercent',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function findForbiddenKeys(
  obj: Record<string, unknown>,
  prefix: string
): string[] {
  const hits: string[] = [];

  for (const [key, val] of Object.entries(obj)) {
    if (FORBIDDEN_PRICING_KEYS.has(key)) {
      hits.push(`${prefix}.${key}`);
    } else if (isPlainObject(val)) {
      hits.push(...findForbiddenKeys(val, `${prefix}.${key}`));
    }
  }

  return hits;
}

function validatePositiveIntField(
  value: unknown,
  fieldPath: string,
  errors: string[]
): string | null {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < 1
  ) {
    errors.push(`${fieldPath} must be a whole number >= 1.`);
    return null;
  }

  return String(value);
}

function validatePercentageField(
  value: unknown,
  fieldPath: string,
  errors: string[]
): string | null {
  if (
    typeof value !== 'number' ||
    !Number.isFinite(value) ||
    value < 0 ||
    value > 100
  ) {
    errors.push(
      `${fieldPath} must be a finite number between 0 and 100.`
    );
    return null;
  }

  return String(value);
}

function pickField(
  obj: Record<string, unknown>,
  canonicalKey: string,
  aliasKey: string
): { value: unknown; label: string } {
  if (obj[canonicalKey] !== undefined) {
    return { value: obj[canonicalKey], label: canonicalKey };
  }

  if (obj[aliasKey] !== undefined) {
    return { value: obj[aliasKey], label: aliasKey };
  }

  return { value: undefined, label: canonicalKey };
}

export function validateLlmWorkloadJsonOutput(
  rawJson: string
): SchemaValidationResult<LlmWorkloadExtractionOutput> {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      valid: false,
      data: null,
      errors: ['Output is not valid JSON.'],
    };
  }

  if (!isPlainObject(parsed)) {
    return {
      valid: false,
      data: null,
      errors: ['Root JSON payload must be an object.'],
    };
  }

  const errors: string[] = [];

  const rootForbidden = findForbiddenKeys(parsed, 'root');

  if (rootForbidden.length > 0) {
    errors.push(
      `LLM output must not include pricing or cost fields (${rootForbidden.join(', ')}).`
    );
  }

  if (!Array.isArray(parsed.workloads) || parsed.workloads.length === 0) {
    errors.push('workloads must be a non-empty array.');
  }

  if (
    parsed.assumptionsUsed !== undefined &&
    (!Array.isArray(parsed.assumptionsUsed) ||
      parsed.assumptionsUsed.some((item) => typeof item !== 'string'))
  ) {
    errors.push(
      'assumptionsUsed must be an array of strings when provided.'
    );
  }

  if (errors.length > 0 || !Array.isArray(parsed.workloads)) {
    return { valid: false, data: null, errors };
  }

  const normalizedWorkloads: WorkloadLine[] = [];

  parsed.workloads.forEach((rawItem: unknown, idx: number) => {
    const path = `workloads[${idx}]`;

    if (!isPlainObject(rawItem)) {
      errors.push(`${path} must be an object.`);
      return;
    }

    const forbidden = findForbiddenKeys(rawItem, path);

    if (forbidden.length > 0) {
      errors.push(
        `${path} contains forbidden pricing/cost fields (${forbidden.join(', ')}).`
      );
    }

    const provider = rawItem.provider as CalculatorProvider;

    if (!CALCULATOR_PROVIDERS.includes(provider)) {
      errors.push(
        `${path}.provider must be one of: ${CALCULATOR_PROVIDERS.join(', ')}.`
      );
    }

    const model =
      typeof rawItem.model === 'string' ? rawItem.model : '';

    let modelValid = false;

    if (CALCULATOR_PROVIDERS.includes(provider)) {
      const allowedModels = PROVIDER_MODELS[provider].map(
        (modelOption) => modelOption.id
      );

      if (!allowedModels.includes(model)) {
        errors.push(
          `${path}.model "${model}" is not a valid model for provider ${provider}.`
        );
      } else {
        modelValid = true;
      }
    }

    const taskType = rawItem.taskType as TaskType;

    const taskValid = TASK_TYPES.some(
      (task) => task.value === taskType
    );

    if (!taskValid) {
      errors.push(`${path}.taskType is not a supported TaskType.`);
    }

    const qualityRequirement =
      rawItem.qualityRequirement as QualityRequirement;

    const qualityValid = QUALITY_REQUIREMENTS.some(
      (quality) => quality.value === qualityRequirement
    );

    if (!qualityValid) {
      errors.push(
        `${path}.qualityRequirement is not a supported QualityRequirement.`
      );
    }

    let name = '';

    if (rawItem.name === undefined) {
      name =
        CALCULATOR_PROVIDERS.includes(provider) && taskValid
          ? `${provider} ${taskType} ${idx + 1}`
          : `Workload ${idx + 1}`;
    } else if (
      typeof rawItem.name === 'string' &&
      rawItem.name.trim().length > 0
    ) {
      name = rawItem.name.trim();
    } else {
      errors.push(`${path}.name must be a non-empty string.`);
    }

    const monthlyRequests = validatePositiveIntField(
      rawItem.monthlyRequests,
      `${path}.monthlyRequests`,
      errors
    );

    const inputField = pickField(
      rawItem,
      'averageInputTokens',
      'avgInputTokens'
    );

    const avgInputTokens = validatePositiveIntField(
      inputField.value,
      `${path}.${inputField.label}`,
      errors
    );

    const outputField = pickField(
      rawItem,
      'averageOutputTokens',
      'avgOutputTokens'
    );

    const avgOutputTokens = validatePositiveIntField(
      outputField.value,
      `${path}.${outputField.label}`,
      errors
    );

    const prefixField = pickField(
      rawItem,
      'repeatedPrefixPercentage',
      'repeatedPrefixPercent'
    );

    const repeatedPrefixPercent = validatePercentageField(
      prefixField.value,
      `${path}.${prefixField.label}`,
      errors
    );

    const batchField = pickField(
      rawItem,
      'batchEligiblePercentage',
      'batchEligiblePercent'
    );

    const batchEligiblePercent = validatePercentageField(
      batchField.value,
      `${path}.${batchField.label}`,
      errors
    );

    if (
      name &&
      CALCULATOR_PROVIDERS.includes(provider) &&
      modelValid &&
      taskValid &&
      qualityValid &&
      monthlyRequests !== null &&
      avgInputTokens !== null &&
      avgOutputTokens !== null &&
      repeatedPrefixPercent !== null &&
      batchEligiblePercent !== null
    ) {
      normalizedWorkloads.push({
        id: `llm-workload-${idx + 1}-${Date.now()}`,
        name,
        provider,
        model,
        taskType,
        qualityRequirement,
        monthlyRequests,
        avgInputTokens,
        avgOutputTokens,
        repeatedPrefixPercent,
        batchEligiblePercent,
      });
    }
  });

  if (errors.length > 0) {
    return { valid: false, data: null, errors };
  }

  return {
    valid: true,
    data: {
      workloads: normalizedWorkloads,
      assumptionsUsed: Array.isArray(parsed.assumptionsUsed)
        ? (parsed.assumptionsUsed as string[])
        : [],
    },
    errors: [],
  };
}
