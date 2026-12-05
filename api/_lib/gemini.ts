import { ZodError } from 'zod';
import { GeminiOutputSchema } from './schema.js';
import { GEMINI_RESPONSE_SCHEMA } from './schema.js';
import { buildSystemInstruction, buildUserPrompt } from './prompt.js';
import { validateGeminiOutputNoLeaks } from './leakFilter.js';
import type { AllowedContext, GeminiTutorOutput } from './stateMachine.js';
import type { HistoryMessage, PredictionInput } from '../../shared/types.js';

export class GeminiUnavailableError extends Error {
  constructor(message = 'AI tutor temporarily unavailable. Please try again.') {
    super(message);
    this.name = 'GeminiUnavailableError';
  }
}

export interface TutorModelRequest {
  systemInstruction: string;
  userPrompt: string;
}

export interface TutorModel {
  generate(request: TutorModelRequest): Promise<unknown>;
}

export interface GeminiClientOptions {
  apiKey?: string;
  primaryModel?: string;
  fallbackModel?: string;
  timeoutMs?: number;
  backoffMs?: [number, number];
  fetchFn?: typeof fetch;
  sleepFn?: (ms: number) => Promise<void>;
}

const DEFAULT_BACKOFF: [number, number] = [400, 1200];
const DEFAULT_TIMEOUT_MS = 12000;

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 500 || status === 503 || status >= 500;
}

class HttpStatusError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export class GeminiTutorModel implements TutorModel {
  private readonly apiKey: string;
  private readonly primaryModel: string;
  private readonly fallbackModel: string;
  private readonly timeoutMs: number;
  private readonly backoffMs: [number, number];
  private readonly fetchFn: typeof fetch;
  private readonly sleepFn: (ms: number) => Promise<void>;

  constructor(options: GeminiClientOptions = {}) {
    this.apiKey = options.apiKey ?? process.env.GEMINI_API_KEY ?? '';
    this.primaryModel =
      options.primaryModel ?? process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';
    this.fallbackModel =
      options.fallbackModel ??
      process.env.GEMINI_FALLBACK_MODEL ??
      'gemini-2.5-flash-lite';
    this.timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.backoffMs = options.backoffMs ?? DEFAULT_BACKOFF;
    this.fetchFn = options.fetchFn ?? fetch;
    this.sleepFn = options.sleepFn ?? defaultSleep;
  }

  private async callModel(
    modelName: string,
    request: TutorModelRequest,
  ): Promise<unknown> {
    if (!this.apiKey) {
      throw new GeminiUnavailableError('GEMINI_API_KEY is not configured.');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName,
      )}:generateContent`;

      const response = await this.fetchFn(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': this.apiKey,
        },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: request.systemInstruction }],
          },
          contents: [
            {
              role: 'user',
              parts: [{ text: request.userPrompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json',
            responseSchema: GEMINI_RESPONSE_SCHEMA,
          },
        }),
      });

      if (!response.ok) {
        throw new HttpStatusError(
          response.status,
          `Gemini API error: HTTP ${response.status}`,
        );
      }

      const json = (await response.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const rawText = json.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        throw new Error('Empty response text from Gemini.');
      }

      return JSON.parse(rawText) as unknown;
    } finally {
      clearTimeout(timer);
    }
  }

  async generate(request: TutorModelRequest): Promise<unknown> {
    const attempts: Array<{ model: string; waitBeforeMs: number }> = [
      { model: this.primaryModel, waitBeforeMs: 0 },
      { model: this.primaryModel, waitBeforeMs: this.backoffMs[0] },
      { model: this.primaryModel, waitBeforeMs: this.backoffMs[1] },
      { model: this.fallbackModel, waitBeforeMs: 0 },
    ];

    let lastError: unknown;
    for (const attempt of attempts) {
      if (!attempt.model) continue;
      if (attempt.waitBeforeMs > 0) {
        await this.sleepFn(attempt.waitBeforeMs);
      }

      try {
        return await this.callModel(attempt.model, request);
      } catch (err) {
        lastError = err;
        const isAbort =
          err instanceof Error &&
          (err.name === 'AbortError' || err.message.includes('aborted'));
        const isRetryableHttp =
          err instanceof HttpStatusError && isRetryableStatus(err.status);

        if (err instanceof HttpStatusError && !isRetryableHttp) {
          throw new GeminiUnavailableError();
        }
        if (!isAbort && !isRetryableHttp && !(err instanceof TypeError)) {
          // Non-network, non-5xx/429 error (e.g., invalid JSON) -> surface to repair/caller
          if (err instanceof SyntaxError) {
            throw err;
          }
        }
      }
    }

    throw lastError instanceof GeminiUnavailableError
      ? lastError
      : new GeminiUnavailableError();
  }
}

export interface RunTutorModelArgs {
  model: TutorModel;
  allowed: AllowedContext;
  history: HistoryMessage[];
  currentMessage: string;
  prediction?: PredictionInput;
}

function formatZodIssues(error: ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
    .join('; ');
}

/**
 * Execute Gemini generation with Zod schema validation, one repair retry,
 * and one leak-filter regeneration retry.
 */
export async function runValidatedGeminiTurn(
  args: RunTutorModelArgs,
): Promise<GeminiTutorOutput> {
  const systemInstruction = buildSystemInstruction();
  let repairFeedback: string | undefined;

  // Up to 2 total attempts (initial + 1 repair/leak regeneration)
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const userPrompt = buildUserPrompt({
      allowed: args.allowed,
      history: args.history,
      currentMessage: args.currentMessage,
      prediction: args.prediction,
      repairFeedback,
    });

    let rawOutput: unknown;
    try {
      rawOutput = await args.model.generate({
        systemInstruction,
        userPrompt,
      });
    } catch (err) {
      if (err instanceof SyntaxError && attempt === 0) {
        repairFeedback = 'Previous output was not valid JSON. Return strict JSON matching the schema.';
        continue;
      }
      throw new GeminiUnavailableError();
    }

    const parsed = GeminiOutputSchema.safeParse(rawOutput);
    if (!parsed.success) {
      if (attempt === 0) {
        repairFeedback = `Schema validation failed: ${formatZodIssues(parsed.error)}. Fix all fields.`;
        continue;
      }
      throw new GeminiUnavailableError();
    }

    const leakResult = validateGeminiOutputNoLeaks(parsed.data, args.allowed);
    if (!leakResult.ok) {
      if (attempt === 0) {
        repairFeedback = `Leak filter rejected your previous candidate (${leakResult.violation}). Regenerate without revealing any forbidden trace details.`;
        continue;
      }
      throw new GeminiUnavailableError();
    }

    return parsed.data;
  }

  throw new GeminiUnavailableError();
}
