import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Calculator,
  CheckCircle2,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { WorkloadLineCard } from '../components/calculator/WorkloadLineCard';
import { WorkloadSummaryPanel } from '../components/calculator/WorkloadSummaryPanel';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Container } from '../components/ui/Container';
import { createWorkloadLine, PROVIDER_MODELS } from '../data/workloadCatalog';
import type {
  CalculatorProvider,
  WorkloadEditableField,
  WorkloadLine,
} from '../types';
import {
  computeWorkloadSummary,
  hasValidationErrors,
  validateAllWorkloads,
} from '../utils/workloadValidation';
import { calculateAggregateCosts } from '../utils/costEngine';
import { validateLlmWorkloadJsonOutput } from '../utils/llmOutputSchema';

type TouchedById = Record<
  string,
  Partial<Record<WorkloadEditableField, boolean>>
>;

const WORKLOAD_STORAGE_KEY = 'tokenwise-workloads-v1';

function loadSavedWorkloads(): WorkloadLine[] {
  try {
    const saved = window.localStorage.getItem(WORKLOAD_STORAGE_KEY);

    if (!saved) {
      return [createWorkloadLine(1)];
    }

    const parsed: unknown = JSON.parse(saved);

    if (
      Array.isArray(parsed) &&
      parsed.length > 0 &&
      parsed.every(
        (item) =>
          item !== null &&
          typeof item === 'object' &&
          typeof (item as { id?: unknown }).id === 'string'
      )
    ) {
      return parsed as WorkloadLine[];
    }
  } catch {
    // Use a fresh workload if saved data is unavailable or invalid.
  }

  return [createWorkloadLine(1)];
}

interface IntakeApiResponse {
  rawJson?: string;
  providerUsed?: string;
  modelUsed?: string;
  error?: string;
  code?: string;
}

export function AnalyzePage() {
  const [workloads, setWorkloads] = useState<WorkloadLine[]>(
    loadSavedWorkloads
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WORKLOAD_STORAGE_KEY,
        JSON.stringify(workloads)
      );
    } catch {
      // Keep the calculator usable if browser storage is unavailable.
    }
  }, [workloads]);

  const [touchedById, setTouchedById] = useState<TouchedById>({});
  const [submitted, setSubmitted] = useState(false);
  const [analysisReady, setAnalysisReady] = useState(false);

  // AI workload intake state
  const [description, setDescription] = useState('');
  const [isExtracting, setIsExtracting] = useState(false);
  const [intakeError, setIntakeError] = useState('');
  const [extractedWorkloads, setExtractedWorkloads] = useState<WorkloadLine[]>([]);
  const [assumptions, setAssumptions] = useState<string[]>([]);
  const [intakeProvider, setIntakeProvider] = useState('');
  const [intakeModel, setIntakeModel] = useState('');
  const [reviewTouched, setReviewTouched] = useState<TouchedById>({});
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const errorsById = useMemo(
    () => validateAllWorkloads(workloads),
    [workloads]
  );

  const formHasErrors = useMemo(
    () => hasValidationErrors(errorsById),
    [errorsById]
  );

  const summary = useMemo(
    () => computeWorkloadSummary(workloads),
    [workloads]
  );

  const costSummary = useMemo(
    () => calculateAggregateCosts(workloads),
    [workloads]
  );

  const reviewErrors = useMemo(
    () => validateAllWorkloads(extractedWorkloads),
    [extractedWorkloads]
  );

  const reviewHasErrors = useMemo(
    () => hasValidationErrors(reviewErrors),
    [reviewErrors]
  );

  const handleFieldChange = (
    id: string,
    field: WorkloadEditableField,
    value: string
  ) => {
    setAnalysisReady(false);
    setWorkloads((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    );
  };

  const handleProviderChange = (id: string, provider: CalculatorProvider) => {
    const firstModel = PROVIDER_MODELS[provider][0]?.id ?? '';
    setAnalysisReady(false);
    setWorkloads((prev) =>
      prev.map((line) =>
        line.id === id ? { ...line, provider, model: firstModel } : line
      )
    );
  };

  const handleFieldBlur = (id: string, field: WorkloadEditableField) => {
    setTouchedById((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: true },
    }));
  };

  const handleAddWorkload = () => {
    setAnalysisReady(false);
    setWorkloads((prev) => [...prev, createWorkloadLine(prev.length + 1)]);
  };

  const handleRemoveWorkload = (id: string) => {
    if (workloads.length <= 1) return;
    setAnalysisReady(false);
    setWorkloads((prev) => prev.filter((line) => line.id !== id));
    setTouchedById((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleReset = () => {
    setWorkloads([createWorkloadLine(1)]);
    setTouchedById({});
    setSubmitted(false);
    setAnalysisReady(false);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    setAnalysisReady(!formHasErrors);
  };

  // Send description to the server-side AI endpoint
  const handleAnalyzeDescription = async () => {
    setIntakeError('');
    setExtractedWorkloads([]);
    setAssumptions([]);
    setReviewTouched({});
    setReviewSubmitted(false);

    if (description.trim().length < 5) {
      setIntakeError('Please describe your AI workload in a little more detail.');
      return;
    }

    setIsExtracting(true);

    try {
      const response = await fetch('/api/analyze-workload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ description: description.trim() }),
      });

      const result = (await response.json()) as IntakeApiResponse;

      if (!response.ok) {
        throw new Error(
          result.error || 'Workload extraction failed. Please use the manual form.'
        );
      }

      if (typeof result.rawJson !== 'string') {
        throw new Error('The server returned an invalid response. Please use the manual form.');
      }

      const validation = validateLlmWorkloadJsonOutput(result.rawJson);

      if (!validation.valid) {
        throw new Error(
          `AI output could not be validated: ${validation.errors.join(' ')}`
        );
      }

      setExtractedWorkloads(validation.data.workloads);
      setAssumptions(validation.data.assumptionsUsed);
      setIntakeProvider(result.providerUsed ?? '');
      setIntakeModel(result.modelUsed ?? '');
    } catch (error) {
      setIntakeError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please enter your workload manually.'
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleReviewFieldChange = (
    id: string,
    field: WorkloadEditableField,
    value: string
  ) => {
    setExtractedWorkloads((prev) =>
      prev.map((line) => (line.id === id ? { ...line, [field]: value } : line))
    );
  };

  const handleReviewProviderChange = (
    id: string,
    provider: CalculatorProvider
  ) => {
    const firstModel = PROVIDER_MODELS[provider][0]?.id ?? '';
    setExtractedWorkloads((prev) =>
      prev.map((line) =>
        line.id === id ? { ...line, provider, model: firstModel } : line
      )
    );
  };

  const handleReviewBlur = (id: string, field: WorkloadEditableField) => {
    setReviewTouched((prev) => ({
      ...prev,
      [id]: { ...prev[id], [field]: true },
    }));
  };

  const handleAddExtractedWorkloads = () => {
    setReviewSubmitted(true);

    if (reviewHasErrors || extractedWorkloads.length === 0) return;

    setWorkloads((prev) => {
      const existingIds = new Set(prev.map((line) => line.id));

      const newLines = extractedWorkloads.map((line, index) => ({
        ...line,
        id: existingIds.has(line.id)
          ? `ai-workload-${Date.now()}-${index}`
          : line.id,
      }));

      return [...prev, ...newLines];
    });

    setExtractedWorkloads([]);
    setAssumptions([]);
    setReviewTouched({});
    setReviewSubmitted(false);
    setAnalysisReady(false);
    setSubmitted(false);
  };

  const invalidLineCount = Object.keys(errorsById).length;

  return (
    <section className="relative overflow-hidden py-10 sm:py-14 lg:py-16">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute -top-24 left-1/3 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl" />
      </div>

      <Container>
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 transition-colors hover:text-emerald-400"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Overview
          </Link>

          <div className="mt-4">
            <Badge>
              <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
              LLM Workload Calculator
            </Badge>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Model your AI traffic and token footprint
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Describe your AI workload in plain English or enter the details manually.
            </p>
          </div>
        </div>

        {/* AI workload intake */}
        <div className="mb-8 rounded-2xl border border-emerald-500/30 bg-navy-900/80 p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-emerald-400" />
            <h2 className="text-lg font-semibold text-white">
              AI-Powered Workload Intake
            </h2>
          </div>

          <p className="mb-4 text-sm text-slate-300">
            Explain how your application uses AI. The AI will extract workload
            details for you to review.
          </p>

          <label
            htmlFor="workload-description"
            className="mb-2 block text-sm font-medium text-slate-200"
          >
            Describe your AI workload
          </label>

          <textarea
            id="workload-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Example: I run a customer support chatbot using OpenAI. It handles around 50,000 requests per month. Each request has about 1,500 input tokens and 350 output tokens. Most requests use the same system prompt."
            rows={5}
            maxLength={4000}
            className="w-full rounded-xl border border-navy-700 bg-navy-950 p-4 text-sm text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />

          <div className="mt-2 text-right text-xs text-slate-500">
            {description.length}/4000 characters
          </div>

          <div className="mt-4">
            <Button
              type="button"
              onClick={handleAnalyzeDescription}
              disabled={isExtracting}
              className="w-full sm:w-auto"
            >
              <Sparkles className="h-4 w-4" />
              {isExtracting ? 'Analyzing workload...' : 'Analyze my workload'}
            </Button>
          </div>

          {intakeError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
            >
              <p className="font-semibold">AI extraction unavailable</p>
              <p className="mt-1">{intakeError}</p>
              <p className="mt-2 text-xs">
                You can continue using the manual workload form below.
              </p>
            </div>
          )}

          {extractedWorkloads.length > 0 && (
            <div className="mt-6 space-y-5 border-t border-navy-700 pt-5">
              <div>
                <h3 className="font-semibold text-white">
                  Review extracted workloads
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Check and edit the extracted information before adding it to your calculator.
                </p>
                {(intakeProvider || intakeModel) && (
                  <p className="mt-2 text-xs text-slate-500">
                    AI provider: {intakeProvider || 'Not provided'} | Model:{' '}
                    {intakeModel || 'Not provided'}
                  </p>
                )}
              </div>

              {extractedWorkloads.map((line, index) => (
                <WorkloadLineCard
                  key={line.id}
                  line={line}
                  index={index}
                  canRemove={false}
                  errors={reviewErrors[line.id] ?? {}}
                  touchedFields={reviewTouched[line.id] ?? {}}
                  submitted={reviewSubmitted}
                  onChange={handleReviewFieldChange}
                  onProviderChange={handleReviewProviderChange}
                  onBlur={handleReviewBlur}
                  onRemove={() => undefined}
                />
              ))}

              {assumptions.length > 0 && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <h4 className="text-sm font-semibold text-amber-200">
                    Assumptions used by AI
                  </h4>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-amber-100/80">
                    {assumptions.map((assumption, index) => (
                      <li key={index}>{assumption}</li>
                    ))}
                  </ul>
                </div>
              )}

              {reviewSubmitted && reviewHasErrors && (
                <p role="alert" className="text-sm text-rose-300">
                  Please correct the highlighted fields before adding these workloads.
                </p>
              )}

              <Button
                type="button"
                onClick={handleAddExtractedWorkloads}
                className="w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                Add reviewed workloads to calculator
              </Button>
            </div>
          )}
        </div>

        {/* Manual calculator feedback */}
        {submitted && formHasErrors && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <p className="font-semibold text-rose-100">
                Please fix validation errors in {invalidLineCount} workload{' '}
                {invalidLineCount === 1 ? 'line' : 'lines'} before continuing.
              </p>
              <p className="mt-0.5 text-xs text-rose-200/80">
                Check the highlighted fields below.
              </p>
            </div>
          </div>
        )}

        {analysisReady && !formHasErrors && (
          <div
            role="status"
            className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-100"
          >
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <p className="font-semibold">
                All {workloads.length} workload lines are validated.
              </p>
              <p className="mt-0.5 text-xs text-emerald-200/80">
                Your token volume breakdown is ready in the summary panel.
                Cost calculations are handled by the deterministic cost engine.
              </p>
            </div>
          </div>
        )}

        {/* Existing manual calculator */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              <h2 className="text-lg font-semibold text-white">
                Manual Workload Configuration
              </h2>

              {workloads.map((line, index) => (
                <WorkloadLineCard
                  key={line.id}
                  line={line}
                  index={index}
                  canRemove={workloads.length > 1}
                  errors={errorsById[line.id] ?? {}}
                  touchedFields={touchedById[line.id] ?? {}}
                  submitted={submitted}
                  onChange={handleFieldChange}
                  onProviderChange={handleProviderChange}
                  onBlur={handleFieldBlur}
                  onRemove={handleRemoveWorkload}
                />
              ))}

              <div className="flex flex-col gap-3 rounded-2xl border border-navy-800 bg-navy-900/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    onClick={handleAddWorkload}
                  >
                    <Plus className="h-4 w-4" />
                    Add Workload Line
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="md"
                    onClick={handleReset}
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
                  </Button>
                </div>

                <Button type="submit" size="md" className="w-full sm:w-auto">
                  <Calculator className="h-4 w-4" />
                  Validate Workload Profile
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <WorkloadSummaryPanel
                summary={summary}
                costSummary={costSummary}
                totalConfiguredLines={workloads.length}
                hasErrors={formHasErrors}
                isAnalyzed={analysisReady}
              />
            </div>
          </div>
        </form>
      </Container>
    </section>
  );
}