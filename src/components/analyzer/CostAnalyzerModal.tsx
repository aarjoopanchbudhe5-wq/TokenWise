import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Sparkles, X } from 'lucide-react';
import {
  PROVIDERS,
  WORKLOAD_CHECKS,
  WORKLOAD_TYPES,
} from '../../data/landingContent';
import type { LLMProvider, WorkloadType } from '../../types';
import { Button } from '../ui/Button';

interface CostAnalyzerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CostAnalyzerModal({ isOpen, onClose }: CostAnalyzerModalProps) {
  const [selectedProviders, setSelectedProviders] = useState<LLMProvider[]>(['OpenAI']);
  const [workload, setWorkload] = useState<WorkloadType>('Chat & Support Assistants');
  const [samplePrompt, setSamplePrompt] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleProvider = (provider: LLMProvider) => {
    setSelectedProviders((prev) =>
      prev.includes(provider)
        ? prev.length > 1
          ? prev.filter((item) => item !== provider)
          : prev
        : [...prev, provider]
    );
  };

  const trimmedPrompt = samplePrompt.trim();
  const characterCount = samplePrompt.length;
  const wordCount = trimmedPrompt ? trimmedPrompt.split(/\s+/).length : 0;
  const recommendedChecks = WORKLOAD_CHECKS[workload];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="analyzer-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-navy-700 bg-navy-900 p-6 shadow-2xl sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-navy-800 pb-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Cost Analysis Intake
            </div>
            <h2
              id="analyzer-modal-title"
              className="mt-1 text-xl font-bold text-white sm:text-2xl"
            >
              Analyze My AI Costs
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Select your model providers and workload to review the optimization checks
              TokenWise prioritizes for your stack.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-navy-700 bg-navy-800 p-2 text-slate-400 transition-colors hover:border-emerald-500/40 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-label="Close analyzer modal"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 space-y-6">
          {/* Provider Selection */}
          <div>
            <p className="text-sm font-medium text-slate-200">
              1. Active LLM Providers
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {PROVIDERS.map((provider) => {
                const isSelected = selectedProviders.includes(provider);
                return (
                  <button
                    key={provider}
                    type="button"
                    onClick={() => toggleProvider(provider)}
                    className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer sm:text-sm ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300'
                        : 'border-navy-700 bg-navy-950/60 text-slate-300 hover:border-navy-600 hover:text-white'
                    }`}
                  >
                    {provider}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Workload Type */}
          <div>
            <label
              htmlFor="workload-select"
              className="block text-sm font-medium text-slate-200"
            >
              2. Primary AI Workload
            </label>
            <select
              id="workload-select"
              value={workload}
              onChange={(event) => setWorkload(event.target.value as WorkloadType)}
              className="mt-2 w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            >
              {WORKLOAD_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>

          {/* Optional Sample Prompt Footprint Check */}
          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sample-prompt"
                className="text-sm font-medium text-slate-200"
              >
                3. Optional: Paste a System Prompt to Inspect Footprint
              </label>
              <span className="font-mono text-xs text-slate-400">
                {wordCount} words &middot; {characterCount} chars
              </span>
            </div>
            <textarea
              id="sample-prompt"
              rows={3}
              value={samplePrompt}
              onChange={(event) => setSamplePrompt(event.target.value)}
              placeholder="Paste a representative system prompt or instruction template..."
              className="mt-2 w-full rounded-xl border border-navy-700 bg-navy-950 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>

          {/* Tailored Audit Checklist */}
          <div className="rounded-xl border border-emerald-500/25 bg-navy-950/75 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <ClipboardCheck className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span>
                Recommended Audit Checks ({selectedProviders.join(', ')})
              </span>
            </div>
            <ul className="mt-3 space-y-3">
              {recommendedChecks.map((check) => (
                <li key={check.title} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-emerald-300">
                      {check.title}
                    </p>
                    <p className="text-xs leading-relaxed text-slate-400">
                      {check.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-navy-800 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">
            Frontend preview ready — connect usage logs or API telemetry in the next phase.
          </p>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}
