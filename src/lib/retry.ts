export interface RetryOptions {
  attempts: number;
  delayMs: number;
}

/** Runs `fn` until it succeeds or `attempts` is used up, waiting `delayMs` between tries. */
export async function retry<T>(fn: () => Promise<T>, { attempts, delayMs }: RetryOptions): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  throw lastError;
}
