import http from 'node:http';
import type { AddressInfo } from 'node:net';
import Lorikeet, { ConversationEventStreamError, generateSignature } from '@lorikeetai/node-sdk';

function frame(id: string, type: string, data: unknown) {
  return `id: ${id}\nevent: ${type}\ndata: ${JSON.stringify({
    type,
    conversationId: 'conv',
    createdAt: '2026-01-01T00:00:00Z',
    data,
  })}\n\n`;
}

async function serve(handler: http.RequestListener) {
  const server = http.createServer(handler);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return { server, baseURL: `http://127.0.0.1:${port}` };
}

describe('conversation.streamEvents', () => {
  test('resolves when open, yields typed frames with IDs, and sends auth headers', async () => {
    const seen: http.IncomingHttpHeaders[] = [];
    const urls: string[] = [];
    const { server, baseURL } = await serve((req, res) => {
      seen.push(req.headers);
      urls.push(req.url!);
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.write(
        frame('1-0', 'message.created', {
          id: 'm1',
          role: 'agent',
          content: '',
          pending: false,
          createdAt: 'x',
          attachments: [],
          quickReplies: [],
        }),
      );
      res.write(
        frame('2-0', 'message.delta', { messageId: 'm1', role: 'agent', delta: 'Hel', replace: false }),
      );
      res.write(frame('3-0', 'message.completed', { messageId: 'm1', role: 'agent', content: 'Hello' }));
    });
    const client = new Lorikeet({ clientID: 'id', clientSecret: 'secret', baseURL });
    const stream = await client.conversation.streamEvents('conv', { types: ['message', 'conversation'] });
    const events = [];
    for await (const event of stream) {
      events.push(event);
      if (event.type === 'message.completed') stream.close();
    }
    server.close();
    expect(events.map((e) => [e.id, e.type])).toEqual([
      ['1-0', 'message.created'],
      ['2-0', 'message.delta'],
      ['3-0', 'message.completed'],
    ]);
    expect(stream.lastEventId).toBe('3-0');
    expect(urls[0]).toBe('/v1/conversation/conv/events?types=message%2Cconversation');
    expect(seen[0]!['authorization']).toBe('Bearer id');
    expect(seen[0]!['x-lorikeet-signature']).toBe(generateSignature(undefined, 'secret'));
  });

  test('uses the client fetch', async () => {
    const { server, baseURL } = await serve((_req, res) => {
      res.writeHead(200, { 'content-type': 'text/event-stream' });
      res.write(': keepalive\n\n');
    });
    const seen: string[] = [];
    const client = new Lorikeet({
      clientID: 'id',
      clientSecret: 'secret',
      baseURL,
      fetch: (input: any, init: any) => {
        seen.push(String(input));
        return fetch(input, init);
      },
    });
    const stream = await client.conversation.streamEvents('conv');
    stream.close();
    server.close();
    expect(seen).toEqual([`${baseURL}/v1/conversation/conv/events`]);
  });

  test('rejects when the server refuses the stream', async () => {
    const { server, baseURL } = await serve((_req, res) => {
      res.writeHead(404, { 'content-type': 'application/json' });
      res.end('{}');
    });
    const client = new Lorikeet({ clientID: 'id', clientSecret: 'secret', baseURL });
    const opened = client.conversation.streamEvents('missing');
    await expect(opened).rejects.toBeInstanceOf(ConversationEventStreamError);
    await expect(opened).rejects.toMatchObject({ status: 404 });
    server.close();
  });
});
