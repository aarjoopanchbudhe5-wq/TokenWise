import type { LucideIcon } from 'lucide-react';

export interface NavItem {
  label: string;
  href: string;
}

export interface CapabilityItem {
  id: string;
  title: string;
  description: string;
  highlights: string[];
  icon: LucideIcon;
}

export interface WorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
  outcome: string;
}

export interface AuditPipelineStage {
  id: string;
  stage: string;
  target: string;
  detail: string;
}

export type LLMProvider = 'OpenAI' | 'Anthropic' | 'Google Gemini' | 'Open-Weight / Self-Hosted';

export type WorkloadType =
  | 'Chat & Support Assistants'
  | 'RAG & Document Search'
  | 'Code Generation & Agents'
  | 'Classification & Extraction';

export interface OptimizationCheck {
  title: string;
  description: string;
}

/* --- LLM Workload Calculator (/analyze) Types --- */

export type CalculatorProvider =
  | 'OpenAI'
  | 'Anthropic'
  | 'Google Gemini'
  | 'Mistral'
  | 'DeepSeek'
  | 'Groq';

export type TaskType =
  | 'Chat'
  | 'Classification/Extraction'
  | 'Summarisation'
  | 'Code Generation'
  | 'RAG/Q&A'
  | 'Agentic';

export type QualityRequirement = 'Standard' | 'Balanced' | 'High' | 'Critical';

export interface ModelOption {
  id: string;
  label: string;
}

export interface TaskTypeOption {
  value: TaskType;
  label: string;
  description: string;
}

export interface QualityRequirementOption {
  value: QualityRequirement;
  label: string;
  description: string;
}

export interface WorkloadLine {
  id: string;
  name: string;
  provider: CalculatorProvider;
  model: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  monthlyRequests: string;
  avgInputTokens: string;
  avgOutputTokens: string;
  repeatedPrefixPercent: string;
  batchEligiblePercent: string;
}

export type WorkloadEditableField = keyof Omit<WorkloadLine, 'id'>;

export type WorkloadFieldErrors = Partial<Record<WorkloadEditableField, string>>;

export type WorkloadErrorsById = Record<string, WorkloadFieldErrors>;

export interface WorkloadLineMetrics {
  id: string;
  name: string;
  provider: CalculatorProvider;
  model: string;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  monthlyRequests: number;
  monthlyInputTokens: number;
  monthlyOutputTokens: number;
  totalMonthlyTokens: number;
  cacheablePrefixTokens: number;
  batchEligibleRequests: number;
}

export interface WorkloadSummaryStats {
  totalWorkloads: number;
  totalMonthlyRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalTokens: number;
  totalCacheablePrefixTokens: number;
  totalBatchEligibleRequests: number;
  lines: WorkloadLineMetrics[];
}
