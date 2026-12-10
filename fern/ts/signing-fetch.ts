// Signs every v4 request: x-lorikeet-signature = base64url(HMAC-SHA256(clientSecret, raw body)).
// Same algorithm as src/lib/generate-signature.ts. Pass as the generated client's `fetch` option.
// Fern calls `fetch` again on each retry, so each attempt is signed again.
import { createHmac } from 'node:crypto';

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
    const signature = createHmac('sha256', clientSecret)
      .update(rawBody(init.body))
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const headers = new Headers(init.headers);
    headers.set('x-lorikeet-signature', signature);
    return base(input, { ...init, headers });
  };
}
