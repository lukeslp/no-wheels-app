/** Reject if `promise` takes longer than `ms`. */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  label = 'request',
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${ms}ms`));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

/** Resolve to `fallback` on timeout or error (never throws). */
export async function settleWithTimeout<T>(
  promise: Promise<T>,
  ms: number,
  fallback: T,
  label = 'request',
): Promise<{ value: T; timedOut: boolean; error?: string }> {
  try {
    const value = await withTimeout(promise, ms, label);
    return { value, timedOut: false };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    return { value: fallback, timedOut: /timed out/i.test(message), error: message };
  }
}
