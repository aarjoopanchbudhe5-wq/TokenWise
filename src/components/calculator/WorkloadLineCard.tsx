import { AlertCircle, Trash2 } from 'lucide-react';
import { getModelPricing } from '../../data/modelPricing';
import {
  CALCULATOR_PROVIDERS,
  PROVIDER_MODELS,
  QUALITY_REQUIREMENTS,
  TASK_TYPES,
} from '../../data/workloadCatalog';
import type {
  CalculatorProvider,
  QualityRequirement,
  TaskType,
  WorkloadEditableField,
  WorkloadFieldErrors,
  WorkloadLine,
} from '../../types';
import { Card } from '../ui/Card';
import { FormField } from '../ui/FormField';

interface WorkloadLineCardProps {
  line: WorkloadLine;
  index: number;
  canRemove: boolean;
  errors: WorkloadFieldErrors;
  touchedFields: Partial<Record<WorkloadEditableField, boolean>>;
  submitted: boolean;
  onChange: (
    id: string,
    field: WorkloadEditableField,
    value: string
  ) => void;
  onProviderChange: (id: string, provider: CalculatorProvider) => void;
  onBlur: (id: string, field: WorkloadEditableField) => void;
  onRemove: (id: string) => void;
}

const BASE_INPUT_CLASSES =
  'w-full rounded-xl border bg-navy-950/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 transition-colors focus:outline-none focus:ring-1';

function getControlClass(hasError: boolean): string {
  return hasError
    ? `${BASE_INPUT_CLASSES} border-rose-500/70 focus:border-rose-400 focus:ring-rose-400`
    : `${BASE_INPUT_CLASSES} border-navy-700 hover:border-navy-600 focus:border-emerald-500 focus:ring-emerald-500`;
}

export function WorkloadLineCard({
  line,
  index,
  canRemove,
  errors,
  touchedFields,
  submitted,
  onChange,
  onProviderChange,
  onBlur,
  onRemove,
}: WorkloadLineCardProps) {
  const modelsForProvider = PROVIDER_MODELS[line.provider] ?? [];

  const getFieldError = (field: WorkloadEditableField): string | undefined => {
    if (!submitted && !touchedFields[field]) return undefined;
    return errors[field];
  };

  const selectedTask = TASK_TYPES.find((item) => item.value === line.taskType);
  const selectedQuality = QUALITY_REQUIREMENTS.find(
    (item) => item.value === line.qualityRequirement
  );
  const modelPricing = getModelPricing(line.provider, line.model);

  return (
    <Card className="relative border-navy-700/90 bg-navy-900/90 p-5 sm:p-6">
      {/* Workload Card Header */}
      <div className="flex flex-col gap-3 border-b border-navy-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 font-mono text-xs font-semibold text-emerald-400">
            {String(index + 1).padStart(2, '0')}
          </span>
          <div>
            <h2 className="text-base font-semibold text-white">
              {line.name.trim() || `Workload ${index + 1}`}
            </h2>
            <p className="text-xs text-slate-400">
              {line.provider} &middot; {line.model} &middot; {line.taskType}
            </p>
          </div>
        </div>

        {canRemove && (
          <button
            type="button"
            onClick={() => onRemove(line.id)}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-navy-700 bg-navy-950/70 px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors cursor-pointer hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 sm:self-auto"
            aria-label={`Remove Workload ${index + 1}`}
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Remove Line
          </button>
        )}
      </div>

      {/* Form Grid */}
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FormField
          id={`${line.id}-name`}
          label="Workload Name"
          error={getFieldError('name')}
          className="sm:col-span-2 lg:col-span-1"
        >
          <input
            id={`${line.id}-name`}
            type="text"
            value={line.name}
            onChange={(e) => onChange(line.id, 'name', e.target.value)}
            onBlur={() => onBlur(line.id, 'name')}
            placeholder="e.g., Support Chat Assistant"
            aria-invalid={Boolean(getFieldError('name'))}
            aria-describedby={
              getFieldError('name') ? `${line.id}-name-error` : undefined
            }
            className={getControlClass(Boolean(getFieldError('name')))}
          />
        </FormField>

        <FormField
          id={`${line.id}-provider`}
          label="AI Provider"
          error={getFieldError('provider')}
        >
          <select
            id={`${line.id}-provider`}
            value={line.provider}
            onChange={(e) =>
              onProviderChange(line.id, e.target.value as CalculatorProvider)
            }
            onBlur={() => onBlur(line.id, 'provider')}
            aria-invalid={Boolean(getFieldError('provider'))}
            className={getControlClass(Boolean(getFieldError('provider')))}
          >
            {CALCULATOR_PROVIDERS.map((provider) => (
              <option key={provider} value={provider}>
                {provider}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id={`${line.id}-model`}
          label="Model"
          error={getFieldError('model')}
        >
          <select
            id={`${line.id}-model`}
            value={line.model}
            onChange={(e) => onChange(line.id, 'model', e.target.value)}
            onBlur={() => onBlur(line.id, 'model')}
            aria-invalid={Boolean(getFieldError('model'))}
            className={getControlClass(Boolean(getFieldError('model')))}
          >
            {modelsForProvider.map((model) => (
              <option key={model.id} value={model.id}>
                {model.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id={`${line.id}-taskType`}
          label="Task Type"
          hint={selectedTask?.description}
          error={getFieldError('taskType')}
        >
          <select
            id={`${line.id}-taskType`}
            value={line.taskType}
            onChange={(e) =>
              onChange(line.id, 'taskType', e.target.value as TaskType)
            }
            onBlur={() => onBlur(line.id, 'taskType')}
            aria-invalid={Boolean(getFieldError('taskType'))}
            className={getControlClass(Boolean(getFieldError('taskType')))}
          >
            {TASK_TYPES.map((task) => (
              <option key={task.value} value={task.value}>
                {task.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id={`${line.id}-qualityRequirement`}
          label="Quality Requirement"
          hint={selectedQuality?.description}
          error={getFieldError('qualityRequirement')}
        >
          <select
            id={`${line.id}-qualityRequirement`}
            value={line.qualityRequirement}
            onChange={(e) =>
              onChange(
                line.id,
                'qualityRequirement',
                e.target.value as QualityRequirement
              )
            }
            onBlur={() => onBlur(line.id, 'qualityRequirement')}
            aria-invalid={Boolean(getFieldError('qualityRequirement'))}
            className={getControlClass(Boolean(getFieldError('qualityRequirement')))}
          >
            {QUALITY_REQUIREMENTS.map((quality) => (
              <option key={quality.value} value={quality.value}>
                {quality.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          id={`${line.id}-monthlyRequests`}
          label="Monthly Requests"
          hint="Total API calls per month"
          error={getFieldError('monthlyRequests')}
        >
          <input
            id={`${line.id}-monthlyRequests`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={line.monthlyRequests}
            onChange={(e) => onChange(line.id, 'monthlyRequests', e.target.value)}
            onBlur={() => onBlur(line.id, 'monthlyRequests')}
            placeholder="e.g., 10000"
            aria-invalid={Boolean(getFieldError('monthlyRequests'))}
            aria-describedby={
              getFieldError('monthlyRequests')
                ? `${line.id}-monthlyRequests-error`
                : `${line.id}-monthlyRequests-hint`
            }
            className={getControlClass(Boolean(getFieldError('monthlyRequests')))}
          />
        </FormField>

        <FormField
          id={`${line.id}-avgInputTokens`}
          label="Avg Input Tokens / Request"
          hint="System prompt + context + user input"
          error={getFieldError('avgInputTokens')}
        >
          <input
            id={`${line.id}-avgInputTokens`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={line.avgInputTokens}
            onChange={(e) => onChange(line.id, 'avgInputTokens', e.target.value)}
            onBlur={() => onBlur(line.id, 'avgInputTokens')}
            placeholder="e.g., 1200"
            aria-invalid={Boolean(getFieldError('avgInputTokens'))}
            aria-describedby={
              getFieldError('avgInputTokens')
                ? `${line.id}-avgInputTokens-error`
                : `${line.id}-avgInputTokens-hint`
            }
            className={getControlClass(Boolean(getFieldError('avgInputTokens')))}
          />
        </FormField>

        <FormField
          id={`${line.id}-avgOutputTokens`}
          label="Avg Output Tokens / Request"
          hint="Average completion length"
          error={getFieldError('avgOutputTokens')}
        >
          <input
            id={`${line.id}-avgOutputTokens`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={line.avgOutputTokens}
            onChange={(e) => onChange(line.id, 'avgOutputTokens', e.target.value)}
            onBlur={() => onBlur(line.id, 'avgOutputTokens')}
            placeholder="e.g., 350"
            aria-invalid={Boolean(getFieldError('avgOutputTokens'))}
            aria-describedby={
              getFieldError('avgOutputTokens')
                ? `${line.id}-avgOutputTokens-error`
                : `${line.id}-avgOutputTokens-hint`
            }
            className={getControlClass(Boolean(getFieldError('avgOutputTokens')))}
          />
        </FormField>

        <FormField
          id={`${line.id}-repeatedPrefixPercent`}
          label="Repeated Input Prefix (%)"
          hint="Share of input reused across calls (0–100)"
          error={getFieldError('repeatedPrefixPercent')}
        >
          <input
            id={`${line.id}-repeatedPrefixPercent`}
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="any"
            value={line.repeatedPrefixPercent}
            onChange={(e) =>
              onChange(line.id, 'repeatedPrefixPercent', e.target.value)
            }
            onBlur={() => onBlur(line.id, 'repeatedPrefixPercent')}
            placeholder="0 to 100"
            aria-invalid={Boolean(getFieldError('repeatedPrefixPercent'))}
            aria-describedby={
              getFieldError('repeatedPrefixPercent')
                ? `${line.id}-repeatedPrefixPercent-error`
                : `${line.id}-repeatedPrefixPercent-hint`
            }
            className={getControlClass(
              Boolean(getFieldError('repeatedPrefixPercent'))
            )}
          />
        </FormField>

        <FormField
          id={`${line.id}-batchEligiblePercent`}
          label="Batch-Eligible Requests (%)"
          hint="Async traffic tolerant of batch latency (0–100)"
          error={getFieldError('batchEligiblePercent')}
        >
          <input
            id={`${line.id}-batchEligiblePercent`}
            type="number"
            inputMode="decimal"
            min={0}
            max={100}
            step="any"
            value={line.batchEligiblePercent}
            onChange={(e) =>
              onChange(line.id, 'batchEligiblePercent', e.target.value)
            }
            onBlur={() => onBlur(line.id, 'batchEligiblePercent')}
            placeholder="0 to 100"
            aria-invalid={Boolean(getFieldError('batchEligiblePercent'))}
            aria-describedby={
              getFieldError('batchEligiblePercent')
                ? `${line.id}-batchEligiblePercent-error`
                : `${line.id}-batchEligiblePercent-hint`
            }
            className={getControlClass(
              Boolean(getFieldError('batchEligiblePercent'))
            )}
          />
        </FormField>
      </div>

      {/* Verified Model Rate Card Bar */}
      <div className="mt-5 rounded-xl border border-navy-800 bg-navy-950/65 px-4 py-3 text-xs">
        {modelPricing && modelPricing.availability === 'verified' ? (
          <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>
                <span className="text-slate-400">Input:</span>{' '}
                <span className="font-mono text-emerald-300">
                  ${modelPricing.inputPer1MTokensUsd}/1M
                </span>
              </span>
              <span>
                <span className="text-slate-400">Output:</span>{' '}
                <span className="font-mono text-emerald-300">
                  ${modelPricing.outputPer1MTokensUsd}/1M
                </span>
              </span>
              <span>
                <span className="text-slate-400">Cache Read:</span>{' '}
                <span className="font-mono text-slate-200">
                  {modelPricing.promptCaching.availability === 'verified' &&
                  modelPricing.promptCaching.cacheReadPer1MTokensUsd !== null
                    ? `$${modelPricing.promptCaching.cacheReadPer1MTokensUsd}/1M`
                    : 'Unavailable'}
                </span>
              </span>
              {modelPricing.promptCaching.availability === 'verified' &&
                modelPricing.promptCaching.cacheWritePer1MTokensUsd !== null &&
                modelPricing.promptCaching.cacheWritePer1MTokensUsd !== '0' && (
                  <span>
                    <span className="text-slate-400">Cache Write:</span>{' '}
                    <span className="font-mono text-slate-200">
                      ${modelPricing.promptCaching.cacheWritePer1MTokensUsd}/1M
                    </span>
                  </span>
                )}
              {modelPricing.promptCaching.availability === 'verified' &&
                modelPricing.promptCaching.cacheStoragePer1MTokensPerHourUsd !==
                  null &&
                modelPricing.promptCaching.cacheStoragePer1MTokensPerHourUsd !==
                  '0' && (
                  <span>
                    <span className="text-slate-400">Storage:</span>{' '}
                    <span className="font-mono text-slate-200">
                      ${modelPricing.promptCaching.cacheStoragePer1MTokensPerHourUsd}
                      /1M/hr
                    </span>
                  </span>
                )}
              <span>
                <span className="text-slate-400">Batch:</span>{' '}
                <span className="font-mono text-slate-200">
                  {modelPricing.batch.availability === 'verified' &&
                  modelPricing.batch.inputPer1MTokensUsd !== null &&
                  modelPricing.batch.outputPer1MTokensUsd !== null
                    ? `$${modelPricing.batch.inputPer1MTokensUsd} / $${modelPricing.batch.outputPer1MTokensUsd}/1M`
                    : 'Unavailable'}
                </span>
              </span>
            </div>
            {modelPricing.verifiedAt && (
              <span className="text-[11px] text-slate-500">
                Verified {modelPricing.verifiedAt}
              </span>
            )}
          </div>
        ) : (
          <div className="flex items-start gap-2 text-amber-200">
            <AlertCircle
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <span>
              <strong className="font-medium">Pricing unavailable:</strong>{' '}
              {modelPricing?.unavailableReason ??
                'Verified rate card is not available for this model.'}
            </span>
          </div>
        )}
      </div>
    </Card>
  );
}
