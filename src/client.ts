// v4 entry point: the Fern-generated client with the v3 constructor options, request
// signing, and the v3 helpers that the spec cannot describe (polling, message, signatures).
// src/fern is generated (scripts/fern-generate ts); this file is ours.
import { Inbox } from './inbox.js';
import { LorikeetClient } from './fern/index.js';
import { fetcher } from './fern/core/index.js';
import type * as Api from './fern/api/index.js';
import { ChatClient } from './fern/api/resources/conversations/resources/chat/client/Client.js';
import { EmailClient } from './fern/api/resources/conversations/resources/email/client/Client.js';
import { SimulationBatchesClient } from './fern/api/resources/simulationBatches/client/Client.js';
import { signingFetch } from './signing-fetch.js';
import { retryingFetch } from './retrying-fetch.js';
import { VERSION } from './version.js';

/** Tags each request with the client that sent it. The API records it as `clientSource`. */
const CLIENT_SOURCE_HEADER = 'X-Lorikeet-Client-Source';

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

type Message = Api.ConversationMessageResponseDto | undefined;
const replied = (c: Message) =>
  c?.status === 'Escalated' ||
  c?.status === 'Error' ||
  c?.latestMessageType === 'BOT_RESPONSE' ||
  c?.latestMessageType === 'PENDING_RESPONSE';

// v3 helpers that the spec cannot describe, added to the generated clients.
declare module './fern/api/resources/conversations/resources/chat/client/Client.js' {
  interface ChatClient {
    /** Gets the conversation until the agent replies, escalates or fails. Polls every 2 s. */
    poll(request: { conversationId: string }, options?: { timeout?: number }): Promise<Message>;
    /** Sends a message, then polls until the agent replies. */
    message(
      request: Api.conversations.ConversationMessageDto,
      options?: { timeout?: number },
    ): Promise<Message>;
  }
}
declare module './fern/api/resources/conversations/resources/email/client/Client.js' {
  interface EmailClient {
    /** Gets the conversation until the agent replies, escalates or fails. Polls every 2 s. */
    poll(request: { conversationId: string }, options?: { timeout?: number }): Promise<Message>;
  }
}
declare module './fern/api/resources/simulationBatches/client/Client.js' {
  interface SimulationBatchesClient {
    /** Gets the batch until its status is `completed`. */
    poll(batchId: string, options?: { interval?: number; timeout?: number }): Promise<Api.SimulationBatch>;
  }
}

ChatClient.prototype.poll = function (q, o) {
  return pollUntil(() => this.get(q), replied, 2_000, o?.timeout ?? 180_000);
};
ChatClient.prototype.message = async function (body, o) {
  const sent = await this.send(body);
  return this.poll({ conversationId: sent.conversationId }, o);
};
EmailClient.prototype.poll = function (q, o) {
  return pollUntil(() => this.get(q), replied, 2_000, o?.timeout ?? 180_000);
};
SimulationBatchesClient.prototype.poll = function (batchId, o) {
  return pollUntil(
    () => this.get(batchId),
    (b) => b.status === 'completed',
    o?.interval ?? 5_000,
    o?.timeout ?? 600_000,
  );
};

export class Lorikeet extends LorikeetClient {
  readonly inbox: Inbox;
  constructor(opts: LorikeetOptions = {}) {
    const clientID = opts.clientID ?? process.env['LORIKEET_CLIENT_ID'];
    const clientSecret = opts.clientSecret ?? process.env['LORIKEET_CLIENT_SECRET'];
    if (!clientID || !clientSecret) throw new Error('Lorikeet: set clientID and clientSecret');
    const maxRetries = opts.maxRetries ?? 2;
    const signed = signingFetch(clientSecret, opts.fetch);
    super({
      baseUrl: opts.baseURL ?? process.env['LORIKEET_BASE_URL'] ?? 'https://api.lorikeetcx.ai',
      token: clientID,
      lorikeetSignature: '',
      headers: { [CLIENT_SOURCE_HEADER]: `sdk-node/${VERSION}` },
      maxRetries,
      timeoutInSeconds: opts.timeout ? opts.timeout / 1000 : undefined,
      // One retry layer: retryingFetch keeps one Idempotency-Key for all attempts of a call
      // (as v3 does). Fern's own retry loop would call fetch again with a new key, so it is
      // turned off, and the client or per-request maxRetries goes to retryingFetch.
      fetch: signed, // client.fetch() passthrough requests
      fetcher: (args) =>
        fetcher({ ...args, maxRetries: 0, fetchFn: retryingFetch(args.maxRetries ?? maxRetries, signed) }),
    });
    this.inbox = new Inbox({
      ...opts,
      clientID,
      clientSecret,
      baseURL: opts.baseURL ?? process.env['LORIKEET_BASE_URL'],
    });
  }
}
