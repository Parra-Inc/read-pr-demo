export interface RetryOptions {
  attempts: number;
  /** First delay. Each later attempt doubles it, capped at `maxDelayMs`. */
  baseDelayMs: number;
  maxDelayMs?: number;
  /** Return false to stop retrying, e.g. for a 4xx or a constraint violation. */
  shouldRetry?: (error: unknown) => boolean;
  random?: () => number;
}

/** Full-jitter exponential backoff: a random delay between 0 and the capped exponential step. */
export function backoffDelay(attempt: number, base: number, max: number, random = Math.random): number {
  const step = Math.min(max, base * 2 ** attempt);
  return Math.round(random() * step);
}

export async function retry<T>(fn: () => Promise<T>, options: RetryOptions): Promise<T> {
  const { attempts, baseDelayMs, maxDelayMs = 30_000, shouldRetry = () => true, random } = options;
  let lastError: unknown;
  for (let attempt = 0; attempt < attempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (!shouldRetry(error) || attempt === attempts - 1) break;
      const delay = backoffDelay(attempt, baseDelayMs, maxDelayMs, random);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastError;
}
