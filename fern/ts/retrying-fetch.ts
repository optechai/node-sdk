// v3 retry behaviour for v4: one Idempotency-Key per call on POST, PUT, PATCH and DELETE,
// reused on every retry, so the config API replays a retried write once.
// Fern's own retries are turned off (maxRetries: 0) because each of them would get a new key.
import { randomUUID } from 'node:crypto';

const WRITE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function shouldRetry(res: Response): boolean {
  const header = res.headers.get('x-should-retry');
  if (header === 'true') return true;
  if (header === 'false') return false;
  return res.status === 408 || res.status === 409 || res.status === 429 || res.status >= 500;
}

function delayMs(res: Response | undefined, attempt: number): number {
  const ms = Number(res?.headers.get('retry-after-ms'));
  if (ms > 0 && ms < 60_000) return ms;
  const s = Number(res?.headers.get('retry-after'));
  if (s > 0 && s < 60) return s * 1000;
  const base = Math.min(0.5 * 2 ** attempt, 8);
  return base * (1 - Math.random() * 0.25) * 1000;
}

export function retryingFetch(maxRetries = 2, base: typeof fetch = fetch): typeof fetch {
  return async (input, init = {}) => {
    const headers = new Headers(init.headers);
    const method = (init.method ?? 'GET').toUpperCase();
    if (WRITE.has(method) && !headers.has('idempotency-key')) {
      headers.set('Idempotency-Key', `lorikeet-node-${randomUUID()}`);
    }
    for (let attempt = 0; ; attempt++) {
      let res: Response | undefined;
      try {
        res = await base(input, { ...init, headers });
        if (attempt >= maxRetries || !shouldRetry(res)) return res;
        await res.body?.cancel();
      } catch (err) {
        if (attempt >= maxRetries || (init.signal as AbortSignal | undefined)?.aborted) throw err;
      }
      await new Promise((r) => setTimeout(r, delayMs(res, attempt)));
    }
  };
}
