// v4 entry point: the Fern-generated client with the v3 constructor options, request
// signing, and the v3 helpers that the spec cannot describe (polling, message, signatures).
// This file is ours: copy it into the generated package and list it in .fernignore.
import { LorikeetClient } from '../../.fern-out/ts/index.ts';
import { signingFetch } from './signing-fetch.ts';
import { retryingFetch } from './retrying-fetch.ts';
import { createHmac } from 'node:crypto';

export interface LorikeetOptions {
  /** Defaults to process.env.LORIKEET_CLIENT_ID. */
  clientID?: string;
  /** Defaults to process.env.LORIKEET_CLIENT_SECRET. */
  clientSecret?: string;
  /** Defaults to process.env.LORIKEET_BASE_URL, then https://api.lorikeetcx.ai. */
  baseURL?: string;
  maxRetries?: number;
  /** Request timeout in ms (v3 unit). */
  timeout?: number;
  fetch?: typeof fetch;
}

/** v3 `generateSignature`: verify webhooks that Lorikeet sends. */
export function generateSignature(payload: string | Uint8Array | undefined, secret: string): string {
  return createHmac('sha256', secret)
    .update(payload ?? '')
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function pollUntil<T>(
  fn: () => Promise<T>,
  done: (r: T) => boolean,
  interval: number,
  timeout: number,
) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const r = await fn();
    if (done(r)) return r;
    await new Promise((res) => setTimeout(res, interval));
  }
  throw new Error('Polling timed out');
}

const replied = (c: any) =>
  c?.status === 'Escalated' ||
  c?.status === 'Error' ||
  c?.latestMessageType === 'BOT_RESPONSE' ||
  c?.latestMessageType === 'PENDING_RESPONSE';

export class Lorikeet extends LorikeetClient {
  constructor(opts: LorikeetOptions = {}) {
    const clientID = opts.clientID ?? process.env['LORIKEET_CLIENT_ID'];
    const clientSecret = opts.clientSecret ?? process.env['LORIKEET_CLIENT_SECRET'];
    if (!clientID || !clientSecret) throw new Error('Lorikeet: set clientID and clientSecret');
    super({
      baseUrl: opts.baseURL ?? process.env['LORIKEET_BASE_URL'] ?? 'https://api.lorikeetcx.ai',
      token: clientID,
      lorikeetSignature: '',
      // Retries run in retryingFetch, which keeps one Idempotency-Key per call (as v3 does).
      maxRetries: 0,
      timeoutInSeconds: opts.timeout ? opts.timeout / 1000 : undefined,
      fetch: retryingFetch(opts.maxRetries ?? 2, signingFetch(clientSecret, opts.fetch)),
    });
    const conversation = super.conversation as any;
    const chat = conversation.chat;
    const email = conversation.email;
    // v3 helpers that wrap generated calls.
    chat.poll = (q: { conversationId: string }, o?: { timeout?: number }) =>
      pollUntil(() => chat.get(q), replied, 2_000, o?.timeout ?? 180_000);
    chat.message = async (body: any, o?: { timeout?: number }) => {
      const sent = await chat.generate(body);
      return chat.poll({ conversationId: sent.conversationId }, o);
    };
    email.poll = (q: { conversationId: string }, o?: { timeout?: number }) =>
      pollUntil(() => email.get(q), replied, 2_000, o?.timeout ?? 180_000);
    const batches = super.simulationBatches as any;
    batches.poll = (batchId: string, o?: { interval?: number; timeout?: number }) =>
      pollUntil(
        () => batches.get(batchId),
        (b: any) => b?.status === 'completed',
        o?.interval ?? 5_000,
        o?.timeout ?? 600_000,
      );
  }
}

export default Lorikeet;
