// Signs every request: x-lorikeet-signature = base64url(HMAC-SHA256(clientSecret, raw body)).
// Pass as the generated client's `fetch` option. Each retry calls `fetch` again, so each
// attempt is signed again.
import { createHmac } from 'node:crypto';

/** v3 `generateSignature`: the signature of a payload. Also verifies webhooks that Lorikeet sends. */
export function generateSignature(payload: string | Uint8Array | undefined, secret: string): string {
  return createHmac('sha256', secret)
    .update(payload ?? '')
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function rawBody(body: RequestInit['body']): string | Uint8Array {
  if (body == null) return '';
  if (typeof body === 'string' || body instanceof Uint8Array) return body;
  if (body instanceof ArrayBuffer) return new Uint8Array(body);
  if (body instanceof URLSearchParams) return body.toString();
  // FormData, Blob and streams have no fixed bytes here, so the signature would be wrong.
  throw new TypeError('Lorikeet request signing needs a string or byte body');
}

export function signingFetch(clientSecret: string, base: typeof fetch = fetch): typeof fetch {
  return async (input, init = {}) => {
    const signature = generateSignature(rawBody(init.body), clientSecret);
    const headers = new Headers(init.headers);
    headers.set('x-lorikeet-signature', signature);
    return base(input, { ...init, headers });
  };
}
