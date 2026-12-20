import { ComponentType, lazy } from 'react';

const RETRY_DELAYS_MS = [250, 650];

/**
 * Retries a dynamic module loader with short backoff to survive transient
 * network blips or preview dev-server restarts before throwing.
 */
export async function importWithRetry<T>(
  importer: () => Promise<T>,
  delaysMs: readonly number[] = RETRY_DELAYS_MS
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= delaysMs.length; attempt += 1) {
    try {
      return await importer();
    } catch (error) {
      lastError = error;
      if (attempt < delaysMs.length) {
        const waitMs = delaysMs[attempt];
        await new Promise<void>((resolve) => {
          globalThis.setTimeout(resolve, waitMs);
        });
      }
    }
  }
  throw lastError;
}

/**
 * Wrapper around React.lazy that retries failed dynamic imports before
 * propagating an error to an error boundary.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  return lazy(() => importWithRetry(importer));
}
