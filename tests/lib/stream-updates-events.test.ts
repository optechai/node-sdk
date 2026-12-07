import Lorikeet from '@lorikeetai/node-sdk';
import type { ChatStreamEvent } from '@lorikeetai/node-sdk/resources/conversation/chat';
import { EventSource } from 'eventsource';

jest.mock('eventsource', () => ({
  EventSource: jest.fn().mockImplementation(() => ({ addEventListener: jest.fn() })),
}));

const openStream = () => {
  const client = new Lorikeet({
    clientID: 'My Client ID',
    clientSecret: 'My Client Secret',
    baseURL: 'https://api.example.com',
  });
  const stream = client.conversation.chat.streamUpdates({ conversationId: 'abc123' });
  const source = (EventSource as unknown as jest.Mock).mock.results[0]!.value;
  const onMessage = source.addEventListener.mock.calls.find(([name]: [string]) => name === 'message')![1];
  const send = (data: unknown) => onMessage({ data: JSON.stringify(data) });
  return { stream, send };
};

const take = async (stream: AsyncIterable<ChatStreamEvent>, count: number) => {
  const events: ChatStreamEvent[] = [];
  for await (const event of stream) {
    events.push(event);
    if (events.length === count) break;
  }
  return events;
};

describe('conversation.chat.streamUpdates events', () => {
  afterEach(() => jest.clearAllMocks());

  test('asks the server for bot replies only', () => {
    openStream();
    const [url] = (EventSource as unknown as jest.Mock).mock.calls[0]!;
    const query = new URL(url).searchParams;
    expect(query.get('sseMessageTypes')).toBe('new-message,message-chunk,message-complete');
    expect(query.get('ticketMessageTypes')).toBe('BOT_RESPONSE');
  });

  // Frames in the shape /v1/ticket/sse/:ticketId sends for a Concierge 2 reply.
  test('reads a reply announced with a nested new-message, then its chunks', async () => {
    const { stream, send } = openStream();
    send({
      type: 'new-message',
      ticketId: 'abc123',
      message: {
        id: 'msg-1',
        ticketId: 'abc123',
        messageType: 'BOT_RESPONSE',
        content: '',
        createdAt: '2026-12-07T00:00:00.000Z',
        updatedAt: '2026-12-07T00:00:00.000Z',
      },
    });
    send({
      type: 'message-chunk',
      ticketId: 'abc123',
      messageId: 'msg-1',
      contentDelta: 'Your order ships today.',
      sortOrder: 0,
    });
    send({ type: 'message-complete', ticketId: 'abc123', messageId: 'msg-1' });
    send({
      type: 'message-chunk',
      ticketId: 'abc123',
      messageId: 'msg-1',
      contentDelta: 'Your order ships today. More soon.',
      sortOrder: 0,
      replace: true,
    });

    expect(await take(stream, 4)).toEqual([
      {
        type: 'new-message',
        messageId: 'msg-1',
        messageType: 'BOT_RESPONSE',
        createdAt: '2026-12-07T00:00:00.000Z',
        content: '',
      },
      {
        type: 'message-chunk',
        messageId: 'msg-1',
        contentDelta: 'Your order ships today.',
        sortOrder: 0,
        replace: false,
      },
      { type: 'message-complete', messageId: 'msg-1' },
      {
        type: 'message-chunk',
        messageId: 'msg-1',
        contentDelta: 'Your order ships today. More soon.',
        sortOrder: 0,
        replace: true,
      },
    ]);
  });
});
