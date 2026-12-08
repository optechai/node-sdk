// Signs every v4 request: x-lorikeet-signature = base64url(HMAC-SHA256(clientSecret, raw body)).
// Same algorithm as src/lib/generate-signature.ts. Pass as the generated client's `fetch` option.
import { createHmac } from 'node:crypto';

export function signingFetch(clientSecret: string, base: typeof fetch = fetch): typeof fetch {
  return async (input, init = {}) => {
    const body = typeof init.body === 'string' ? init.body : '';
    const signature = createHmac('sha256', clientSecret)
      .update(body)
      .digest('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    const headers = new Headers(init.headers);
    headers.set('x-lorikeet-signature', signature);
    return base(input, { ...init, headers });
  };
}
