
import type {
  CalculatorProvider,
  ModelOption,
  QualityRequirementOption,
  TaskTypeOption,
  WorkloadLine,
} from '../types/index.js';

export const CALCULATOR_PROVIDERS: CalculatorProvider[] = [
  'OpenAI',
  'Anthropic',
  'Google Gemini',
  'Mistral',
  'DeepSeek',
  'Groq',
];

export const PROVIDER_MODELS: Record<CalculatorProvider, ModelOption[]> = {
  OpenAI: [
    { id: 'gpt-6.3-astra', label: 'GPT-6.3 Astra (Flagship)' },
    { id: 'gpt-6.2-sol', label: 'GPT-6.2 Sol (Mid-High)' },
    { id: 'gpt-6.1-terra', label: 'GPT-6.1 Terra (Mid-Tier)' },
    { id: 'gpt-6-luna', label: 'GPT-6 Luna (Smallest)' },
    { id: 'gpt-4.1', label: 'GPT-4.1 (Legacy)' },
    { id: 'gpt-4.1-mini', label: 'GPT-4.1 Mini (Legacy)' },
    { id: 'gpt-4.1-nano', label: 'GPT-4.1 Nano (Legacy)' },
  ],
  Anthropic: [
    { id: 'claude-opus-5-5', label: 'Claude Opus 5.5 (Flagship)' },
    { id: 'claude-sonnet-5-5', label: 'Claude Sonnet 5.5 (Mid-Tier)' },
    { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5 (Smallest)' },
    { id: 'claude-opus-4', label: 'Claude Opus 4 (Legacy)' },
    { id: 'claude-sonnet-4', label: 'Claude Sonnet 4 (Legacy)' },
  ],
  'Google Gemini': [
    { id: 'gemini-4-carbon', label: 'Gemini 4 Carbon (Flagship)' },
    { id: 'gemini-3.8-flash', label: 'Gemini 3.8 Flash (Mid-Tier)' },
    { id: 'gemini-3.1-flash-lite', label: 'Gemini 3.1 Flash-Lite (Compact)' },
    { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Smallest)' },
  ],
  Mistral: [
    { id: 'mistral-large-latest', label: 'Mistral Large 4 (Flagship)' },
    { id: 'magistral-medium', label: 'Magistral Medium (Reasoning Mid-Tier)' },
    { id: 'mistral-small-latest', label: 'Mistral Small 4 (Mid-Tier)' },
    { id: 'ministral-3-8b', label: 'Ministral 3 8B (Compact)' },
    { id: 'ministral-3-3b', label: 'Ministral 3 3B (Smallest)' },
  ],
  DeepSeek: [
    { id: 'deepseek-v4-pro', label: 'DeepSeek-V4-Pro (Flagship)' },
    { id: 'deepseek-flash', label: 'DeepSeek-V4.1-Flash (Fast / Smallest)' },
    { id: 'deepseek-chat', label: 'DeepSeek Chat (Retired - Unavailable)' },
    { id: 'deepseek-reasoner', label: 'DeepSeek Reasoner (Retired - Unavailable)' },
  ],
  Groq: [
    { id: 'qwen/qwen3.8-27b', label: 'Qwen 3.8 27B (Flagship Verified)' },
    { id: 'openai/gpt-oss-120b', label: 'GPT-OSS 120B (Mid-Tier)' },
    { id: 'openai/gpt-oss-20b', label: 'GPT-OSS 20B (Smallest)' },
    { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile (Enterprise - Unavailable)' },
    { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant (Enterprise - Unavailable)' },
  ],
};

export const TASK_TYPES: TaskTypeOption[] = [
  {
    value: 'Chat',
    label: 'Chat',
    description: 'Conversational assistants and multi-turn customer interactions',
  },
  {
    value: 'Classification/Extraction',
    label: 'Classification/Extraction',
    description: 'Structured tagging, entity extraction, and schema parsing',
  },
  {
    value: 'Summarisation',
    label: 'Summarisation',
    description: 'Condensing transcripts, articles, tickets, or reports',
  },
  {
    value: 'Code Generation',
    label: 'Code Generation',
    description: 'Code synthesis, refactoring, review, and test generation',
  },
  {
    value: 'RAG/Q&A',
    label: 'RAG/Q&A',
    description: 'Retrieval-augmented answering over documents and knowledge bases',
  },
  {
    value: 'Agentic',
    label: 'Agentic',
    description: 'Multi-step planning, tool calling, and autonomous workflows',
  },
];

export const QUALITY_REQUIREMENTS: QualityRequirementOption[] = [
  {
    value: 'Standard',
    label: 'Standard',
    description: 'Suitable for straightforward formatting, routing, or lightweight tasks',
  },
  {
    value: 'Balanced',
    label: 'Balanced',
    description: 'Consistent production quality with sensitivity to latency and token footprint',
  },
  {
    value: 'High',
    label: 'High',
    description: 'Strong instruction adherence and nuanced multi-step reasoning',
  },
  {
    value: 'Critical',
    label: 'Critical',
    description: 'Maximum accuracy required; minimal tolerance for reasoning errors',
  },
];

let workloadCounter = 1;

export function createWorkloadLine(index?: number): WorkloadLine {
  const displayIndex = index ?? workloadCounter;
  workloadCounter += 1;

  const defaultProvider: CalculatorProvider = 'OpenAI';
  const defaultModel = PROVIDER_MODELS[defaultProvider][0].id;

  return {
    id: `workload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: `Workload ${displayIndex}`,
    provider: defaultProvider,
    model: defaultModel,
    taskType: 'Chat',
    qualityRequirement: 'Balanced',
    monthlyRequests: '10000',
    avgInputTokens: '1200',
    avgOutputTokens: '350',
    repeatedPrefixPercent: '40',
    batchEligiblePercent: '10',
  };
}
