import { validateLlmWorkloadJsonOutput } from '../src/utils/llmOutputSchema.ts';
import {
  buildWorkloadExtractionUserPrompt,
  WORKLOAD_EXTRACTION_SYSTEM_PROMPT,
} from './intakePrompt.ts';

export type ServerLlmProvider = 'openai' | 'anthropic' | 'gemini';

export interface IntakeApiResponseBody {
  rawJson?: string;
  providerUsed?: ServerLlmProvider;
  modelUsed?: string;
  code?:
    | 'BAD_REQUEST'
    | 'API_KEY_MISSING'
    | 'TIMEOUT'
    | 'UPSTREAM_ERROR'
    | 'INVALID_LLM_OUTPUT';
  error?: string;
  validationErrors?: string[];
}

export interface IntakeHandlerResult {
  status: number;
  body: IntakeApiResponseBody;
}

const DEFAULT_TIMEOUT_MS = 15000;
const MIN_DESCRIPTION_LENGTH = 5;
const MAX_DESCRIPTION_LENGTH = 4000;

interface ResolvedLlmConfig {
  provider: ServerLlmProvider;
  apiKey: string;
  model: string;
  timeoutMs: number;
}

function parseTimeoutMs(rawTimeout: string | undefined): number {
  if (!rawTimeout) return DEFAULT_TIMEOUT_MS;
  const parsed = Number(rawTimeout);
  if (!Number.isFinite(parsed) || parsed < 1000 || parsed > 60000) {
    return DEFAULT_TIMEOUT_MS;
  }
  return Math.round(parsed);
}

function resolveLlmConfig(
  env: Record<string, string | undefined>
): ResolvedLlmConfig | null {
  const timeoutMs = parseTimeoutMs(env.TOKENWISE_LLM_TIMEOUT_MS);
  const explicitProvider = env.TOKENWISE_LLM_PROVIDER?.toLowerCase().trim();

  if (explicitProvider === 'anthropic' && env.ANTHROPIC_API_KEY?.trim()) {
    return {
      provider: 'anthropic',
      apiKey: env.ANTHROPIC_API_KEY.trim(),
      model: env.TOKENWISE_LLM_MODEL?.trim() || 'claude-haiku-5-5',
      timeoutMs,
    };
  }

  if (explicitProvider === 'gemini' && env.GEMINI_API_KEY?.trim()) {
    return {
      provider: 'gemini',
      apiKey: env.GEMINI_API_KEY.trim(),
      model: env.TOKENWISE_LLM_MODEL?.trim() || 'gemini-3.1-flash-lite',
      timeoutMs,
    };
  }

  if (explicitProvider === 'openai' && env.OPENAI_API_KEY?.trim()) {
    return {
      provider: 'openai',
      apiKey: env.OPENAI_API_KEY.trim(),
      model: env.TOKENWISE_LLM_MODEL?.trim() || 'gpt-4.1-mini',
      timeoutMs,
    };
  }

  // Auto-detect when TOKENWISE_LLM_PROVIDER is unset
  if (!explicitProvider) {
    if (env.OPENAI_API_KEY?.trim()) {
      return {
        provider: 'openai',
        apiKey: env.OPENAI_API_KEY.trim(),
        model: env.TOKENWISE_LLM_MODEL?.trim() || 'gpt-4.1-mini',
        timeoutMs,
      };
    }
    if (env.ANTHROPIC_API_KEY?.trim()) {
      return {
        provider: 'anthropic',
        apiKey: env.ANTHROPIC_API_KEY.trim(),
        model: env.TOKENWISE_LLM_MODEL?.trim() || 'claude-haiku-5-5',
        timeoutMs,
      };
    }
    if (env.GEMINI_API_KEY?.trim()) {
      return {
        provider: 'gemini',
        apiKey: env.GEMINI_API_KEY.trim(),
        model: env.TOKENWISE_LLM_MODEL?.trim() || 'gemini-3.1-flash-lite',
        timeoutMs,
      };
    }
  }

  return null;
}

function stripMarkdownFences(rawText: string): string {
  const trimmed = rawText.trim();
  const fencedMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fencedMatch ? fencedMatch[1].trim() : trimmed;
}

async function callUpstreamLlm(
  config: ResolvedLlmConfig,
  description: string,
  fetchImpl: typeof fetch,
  signal: AbortSignal
): Promise<string> {
  const userPrompt = buildWorkloadExtractionUserPrompt(description);

  if (config.provider === 'openai') {
    const response = await fetchImpl('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: WORKLOAD_EXTRACTION_SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`OpenAI API returned HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const content = payload.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error('OpenAI response did not contain message content.');
    }
    return stripMarkdownFences(content);
  }

  if (config.provider === 'anthropic') {
    const response = await fetchImpl('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.model,
        max_tokens: 1500,
        temperature: 0,
        system: WORKLOAD_EXTRACTION_SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
      signal,
    });

    if (!response.ok) {
      throw new Error(`Anthropic API returned HTTP ${response.status}.`);
    }

    const payload = (await response.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    const textBlock = payload.content?.find((c) => c.type === 'text')?.text;
    if (typeof textBlock !== 'string' || !textBlock.trim()) {
      throw new Error('Anthropic response did not contain text content.');
    }
    return stripMarkdownFences(textBlock);
  }

  // Gemini REST API (API key passed in header, never query string)
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.model)}:generateContent`;
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': config.apiKey,
    },
    body: JSON.stringify({
      systemInstruction: {
        parts: [{ text: WORKLOAD_EXTRACTION_SYSTEM_PROMPT }],
      },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0,
        responseMimeType: 'application/json',
      },
    }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Gemini API returned HTTP ${response.status}.`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{
      content?: { parts?: Array<{ text?: string }> };
    }>;
  };
  const textPart = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof textPart !== 'string' || !textPart.trim()) {
    throw new Error('Gemini response did not contain text content.');
  }
  return stripMarkdownFences(textPart);
}

/**
 * Server-side handler for POST /api/analyze-workload.
 * Never exposes API keys to the browser and enforces schema validation before returning.
 */
export async function handleWorkloadIntakeRequest(
  requestBody: unknown,
  env: Record<string, string | undefined> = process.env,
  fetchImpl: typeof fetch = fetch
): Promise<IntakeHandlerResult> {
  if (
    typeof requestBody !== 'object' ||
    requestBody === null ||
    typeof (requestBody as { description?: unknown }).description !== 'string'
  ) {
    return {
      status: 400,
      body: {
        code: 'BAD_REQUEST',
        error: 'Provide a plain-English "description" string in the request body.',
      },
    };
  }

  const description = (requestBody as { description: string }).description.trim();
  if (description.length < MIN_DESCRIPTION_LENGTH) {
    return {
      status: 400,
      body: {
        code: 'BAD_REQUEST',
        error: `Please enter at least ${MIN_DESCRIPTION_LENGTH} characters describing your LLM workload.`,
      },
    };
  }

  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return {
      status: 400,
      body: {
        code: 'BAD_REQUEST',
        error: `Workload description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
      },
    };
  }

  const config = resolveLlmConfig(env);
  if (!config) {
    return {
      status: 503,
      body: {
        code: 'API_KEY_MISSING',
        error:
          'AI intake is unavailable because no server-side LLM API key is configured (set OPENAI_API_KEY, ANTHROPIC_API_KEY, or GEMINI_API_KEY). You can continue using the manual workload form below.',
      },
    };
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs);

  let rawJson: string;
  try {
    rawJson = await callUpstreamLlm(
      config,
      description,
      fetchImpl,
      controller.signal
    );
  } catch (error) {
    if (
      error instanceof Error &&
      (error.name === 'AbortError' || error.message.toLowerCase().includes('abort'))
    ) {
      return {
        status: 504,
        body: {
          code: 'TIMEOUT',
          error:
            'The AI workload parser timed out before responding. Please try again or enter your workload manually below.',
        },
      };
    }

    return {
      status: 502,
      body: {
        code: 'UPSTREAM_ERROR',
        error:
          'Unable to reach the configured LLM provider right now. You can retry or continue with the manual workload form below.',
      },
    };
  } finally {
    clearTimeout(timer);
  }

  const validation = validateLlmWorkloadJsonOutput(rawJson);
  if (!validation.valid) {
    return {
      status: 422,
      body: {
        code: 'INVALID_LLM_OUTPUT',
        error:
          'The AI response did not match TokenWise’s strict workload JSON schema. Please refine your description or continue manually below.',
        validationErrors: validation.errors,
      },
    };
  }

  return {
    status: 200,
    body: {
      rawJson,
      providerUsed: config.provider,
      modelUsed: config.model,
    },
  };
}
