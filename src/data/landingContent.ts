import {
  Cpu,
  DatabaseZap,
  FileSearch,
  Gauge,
  GitBranch,
  Scissors,
} from 'lucide-react';
import type {
  AuditPipelineStage,
  CapabilityItem,
  LLMProvider,
  NavItem,
  OptimizationCheck,
  WorkflowStep,
  WorkloadType,
} from '../types';

export const NAV_ITEMS: NavItem[] = [
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Optimization Levers', href: '#levers' },
];

export const HERO_PIPELINE_STAGES: AuditPipelineStage[] = [
  {
    id: 'prompt-audit',
    stage: 'Prompt & Context Audit',
    target: 'System & Few-Shot Tokens',
    detail: 'Flags redundant instructions, oversized schemas, and unpruned conversation history.',
  },
  {
    id: 'model-routing',
    stage: 'Model Fit Evaluation',
    target: 'Task-to-Model Alignment',
    detail: 'Identifies simple classification, extraction, or routing calls sent to frontier models.',
  },
  {
    id: 'cache-readiness',
    stage: 'Caching Readiness',
    target: 'Prefix & Semantic Reuse',
    detail: 'Detects static prompt prefixes and recurring queries suitable for provider or semantic caching.',
  },
  {
    id: 'output-controls',
    stage: 'Output Token Guardrails',
    target: 'Completion Verbosity',
    detail: 'Pinpoints unbounded completions and formatting overhead that inflate output token bills.',
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    id: 'prompt-compression',
    title: 'Prompt & Context Pruning',
    description:
      'Analyze system prompts, tool definitions, and RAG payloads to eliminate repetitive tokens before every request leaves your application.',
    highlights: [
      'Spot bloated JSON schemas and unused tool specs',
      'Identify redundant few-shot examples',
      'Right-size retrieved context chunks',
    ],
    icon: Scissors,
  },
  {
    id: 'model-routing',
    title: 'Intelligent Model Routing',
    description:
      'Match each workload to the right model tier instead of sending every request to your most expensive reasoning endpoint.',
    highlights: [
      'Separate high-complexity reasoning from routine tasks',
      'Map structured extraction to compact models',
      'Evaluate quality-to-cost tradeoffs per endpoint',
    ],
    icon: GitBranch,
  },
  {
    id: 'caching-opportunities',
    title: 'Prompt & Semantic Caching',
    description:
      'Structure static instructions and recurring user queries to take advantage of provider prompt caching and semantic cache layers.',
    highlights: [
      'Reorder prompt blocks for stable cacheable prefixes',
      'Detect frequently repeated queries across sessions',
      'Reduce redundant re-processing of shared documents',
    ],
    icon: DatabaseZap,
  },
  {
    id: 'endpoint-visibility',
    title: 'Endpoint-Level Cost Attribution',
    description:
      'Break down token consumption by feature, model, and prompt template so engineering teams see exactly where API spend originates.',
    highlights: [
      'Track input vs. output token ratios by route',
      'Spot runaway retry loops and long-context spikes',
      'Monitor changes across prompt and model updates',
    ],
    icon: Gauge,
  },
  {
    id: 'payload-inspection',
    title: 'Token Footprint Diagnostics',
    description:
      'Inspect how system instructions, user inputs, and tool outputs contribute to total request size across multi-turn workflows.',
    highlights: [
      'Surface multi-turn context growth patterns',
      'Audit agent loop token accumulation',
      'Pinpoint verbose markdown or preamble overhead',
    ],
    icon: FileSearch,
  },
  {
    id: 'provider-agnostic',
    title: 'Multi-Provider Compatibility',
    description:
      'Designed around common LLM API patterns so teams using one or multiple model providers can standardize optimization practices.',
    highlights: [
      'Works across OpenAI, Anthropic, Gemini, and self-hosted APIs',
      'Consistent token auditing rules across teams',
      'Clear recommendations without vendor lock-in',
    ],
    icon: Cpu,
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    stepNumber: '01',
    title: 'Inspect your prompts & traffic profile',
    description:
      'Review your active LLM providers, prompt templates, context sizes, and workload patterns to establish a clear baseline of how tokens are spent.',
    outcome: 'Full visibility into input, context, and output drivers',
  },
  {
    stepNumber: '02',
    title: 'Pinpoint structural token waste',
    description:
      'TokenWise highlights where oversized system prompts, uncached static prefixes, verbose outputs, or over-provisioned models are driving avoidable spend.',
    outcome: 'Prioritized optimization checklist tailored to your stack',
  },
  {
    stepNumber: '03',
    title: 'Apply targeted engineering fixes',
    description:
      'Implement concrete improvements—tighter prompts, cache-friendly message ordering, output limits, and task-appropriate routing—while keeping response quality intact.',
    outcome: 'Leaner LLM calls with predictable API usage',
  },
];

export const PROVIDERS: LLMProvider[] = [
  'OpenAI',
  'Anthropic',
  'Google Gemini',
  'Open-Weight / Self-Hosted',
];

export const WORKLOAD_TYPES: WorkloadType[] = [
  'Chat & Support Assistants',
  'RAG & Document Search',
  'Code Generation & Agents',
  'Classification & Extraction',
];

export const WORKLOAD_CHECKS: Record<WorkloadType, OptimizationCheck[]> = {
  'Chat & Support Assistants': [
    {
      title: 'Conversation History Windowing',
      description: 'Cap or summarize older turns so multi-turn chats do not re-send the full transcript on every message.',
    },
    {
      title: 'Static System Prompt Prefix Ordering',
      description: 'Place immutable instructions and knowledge at the top of the prompt to maximize provider prompt cache hits.',
    },
    {
      title: 'Response Length & Tone Constraints',
      description: 'Add explicit conciseness constraints and `max_tokens` boundaries to trim unnecessary output tokens.',
    },
  ],
  'RAG & Document Search': [
    {
      title: 'Chunk Size & Top-K Tuning',
      description: 'Audit retrieved chunk counts and overlap so irrelevant passages are excluded before generation.',
    },
    {
      title: 'Shared Document Prefix Caching',
      description: 'Keep recurring reference documents in stable prompt positions for repeated queries over the same corpus.',
    },
    {
      title: 'Lightweight Reranking Before Synthesis',
      description: 'Use a smaller model or cross-encoder to filter context before invoking a larger synthesis model.',
    },
  ],
  'Code Generation & Agents': [
    {
      title: 'Tool Definition Pruning',
      description: 'Load only the tool schemas relevant to the current step rather than attaching every integration schema.',
    },
    {
      title: 'Step-Level Model Routing',
      description: 'Route planning or complex edits to stronger models while delegating boilerplate or formatting to faster tiers.',
    },
    {
      title: 'Loop & Retry Guardrails',
      description: 'Enforce strict iteration budgets and diff-only outputs so failed agent loops do not burn tokens.',
    },
  ],
  'Classification & Extraction': [
    {
      title: 'Compact Model Migration Check',
      description: 'Evaluate whether smaller, faster models meet accuracy targets for deterministic labeling or JSON extraction.',
    },
    {
      title: 'Minimal Structured Output Schemas',
      description: 'Return compact keys or enum codes instead of verbose explanatory prose.',
    },
    {
      title: 'Batching & Deduplication',
      description: 'Detect duplicate inputs and group high-volume offline classification requests where latency allows.',
    },
  ],
};
