import { EventSource, type ErrorEvent } from 'eventsource';
import type { ConversationEvent } from '../resources/config-types';
import { DeferredAsyncIterable } from './promise';
import { generateSignature } from './generate-signature';

/** One frame of the conversation event stream: the event plus its stream ID. */
export type ConversationEventFrame = ConversationEvent & {
  /** The frame ID. Pass it as `lastEventId` to resume after this event. */
  id: string;
};

export type ConversationEventCategory = 'message' | 'conversation' | 'agent' | 'wait_time';

export interface ConversationStreamEventsParams {
  /** The categories to receive. Defaults to all. `stream.reset` is always sent. */
  types?: Array<ConversationEventCategory>;
  /** Resume after this frame ID, for example one you stored. */
  lastEventId?: string;
}

/** The error that a stream rejects with when it cannot connect, for example on a 401 or 404. */
export class ConversationEventStreamError extends Error {
  /** The HTTP status, when the server answered with one. */
  readonly status: number | undefined;

  constructor(evt: ErrorEvent) {
    super(
      `Conversation event stream failed${evt.code ? ` with HTTP ${evt.code}` : ''}${
        evt.message ? `: ${evt.message}` : ''
      }`,
    );
    this.name = 'ConversationEventStreamError';
    this.status = evt.code;
  }
}

const EVENT_NAMES: Array<ConversationEvent['type']> = [
  'message.created',
  'message.delta',
  'message.completed',
  'conversation.escalated',
  'conversation.closed',
  'conversation.unavailable',
  'agent.thinking',
  'agent.typing',
  'wait_time.estimated',
  'stream.reset',
];

/**
 * An open stream of conversation events. Iterate it with `for await`, and call
 * `close()` when you are done. The stream reconnects by itself and resumes
 * after the last frame it received.
 */
export class ConversationEventStream implements AsyncIterable<ConversationEventFrame> {
  private readonly output = new DeferredAsyncIterable<ConversationEventFrame>();
  private closed = false;

  /** The ID of the last frame received. Store it to resume later. */
  lastEventId: string | undefined;

  /** @internal */
  constructor(private readonly source: EventSource) {
    for (const name of EVENT_NAMES) {
      source.addEventListener(name, (evt) => {
        if (this.closed) return;
        this.lastEventId = evt.lastEventId || this.lastEventId;
        this.output.push({ ...(JSON.parse(evt.data) as ConversationEvent), id: evt.lastEventId });
      });
    }
    source.addEventListener('error', (evt) => {
      // EventSource retries network errors by itself. It stops only on an HTTP
      // error such as 401 or 404, and then its state is CLOSED.
      if (source.readyState === EventSource.CLOSED && !this.closed) {
        this.closed = true;
        this.output.reject(new ConversationEventStreamError(evt));
      }
    });
  }

  /** Close the connection and end the iteration. */
  close(): void {
    if (this.closed) return;
    this.closed = true;
    this.source.close();
    this.output.complete();
  }

  [Symbol.asyncIterator](): AsyncIterator<ConversationEventFrame> {
    return this.output[Symbol.asyncIterator]();
  }
}

/** @internal */
export function openConversationEventStream(
  client: { baseURL: string; clientID: string; clientSecret: string; fetchOptions?: object | undefined },
  conversationId: string,
  params: ConversationStreamEventsParams = {},
): Promise<ConversationEventStream> {
  const query = new URLSearchParams();
  if (params.types?.length) query.set('types', params.types.join(','));
  if (params.lastEventId) query.set('lastEventId', params.lastEventId);
  const qs = query.toString();
  const url = `${client.baseURL}/v1/conversation/${encodeURIComponent(conversationId)}/events${
    qs ? `?${qs}` : ''
  }`;
  const signature = generateSignature(undefined, client.clientSecret);
  // Use the client's own fetch and fetchOptions (for example a proxy agent), as
  // every other request does.
  const clientFetch: typeof fetch = (client as unknown as { fetch: typeof fetch }).fetch ?? fetch;
  const source = new EventSource(url, {
    fetch: (input, init) =>
      clientFetch.call(undefined, input, {
        ...(client.fetchOptions as RequestInit | undefined),
        ...init, // keeps Last-Event-ID and the abort signal, so a reconnect resumes
        headers: {
          ...init.headers,
          Authorization: `Bearer ${client.clientID}`,
          'x-lorikeet-signature': signature,
        },
      }),
  });
  const stream = new ConversationEventStream(source);
  return new Promise((resolve, reject) => {
    const onOpen = () => {
      source.removeEventListener('error', onError);
      resolve(stream);
    };
    const onError = (evt: ErrorEvent) => {
      if (source.readyState !== EventSource.CLOSED) return; // retrying
      source.removeEventListener('open', onOpen);
      reject(new ConversationEventStreamError(evt));
    };
    source.addEventListener('open', onOpen, { once: true });
    source.addEventListener('error', onError);
  });
}
