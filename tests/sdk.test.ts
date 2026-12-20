// Behaviour that v4 adds on top of the generated client: request signing, retries with one
// Idempotency-Key per call, SSE streaming, the v3 constructor options and helpers.
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import Lorikeet, { Lorikeet as Named, generateSignature, LorikeetError } from '@lorikeetai/node-sdk';
import { VERSION } from '@lorikeetai/node-sdk/version';

type Seen = { method: string; url: string; body: string; headers: http.IncomingHttpHeaders };
type Reply = (req: Seen) => { status?: number; headers?: Record<string, string>; body: string };

let server: http.Server;
let baseURL: string;
let seen: Seen[] = [];
let reply: Reply = () => ({ body: '{}' });

beforeAll(async () => {
  server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const s = {
        method: req.method!,
        url: req.url!,
        body: Buffer.concat(chunks).toString(),
        headers: req.headers,
      };
      seen.push(s);
      const r = reply(s);
      res.writeHead(r.status ?? 200, { 'content-type': 'application/json', ...r.headers });
      res.end(r.body);
    });
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  baseURL = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => new Promise<void>((r) => server.close(() => r())));
beforeEach(() => {
  seen = [];
  reply = () => ({ body: JSON.stringify({ id: 'cng_1' }) });
});

const client = (o: { maxRetries?: number } = {}) =>
  new Lorikeet({ clientID: 'test-client', clientSecret: 'test-secret', baseURL, ...o });

describe('Lorikeet', () => {
  it('is the default export and a named export', () => {
    expect(Named).toBe(Lorikeet);
  });

  it('needs a client ID and secret', () => {
    const env = { ...process.env };
    delete process.env['LORIKEET_CLIENT_ID'];
    delete process.env['LORIKEET_CLIENT_SECRET'];
    expect(() => new Lorikeet({ baseURL })).toThrow('set clientID and clientSecret');
    process.env = env;
  });

  it('signs the raw body of a write and sends the client ID as a bearer token', async () => {
    await client().concierges.create({ name: 'Support', description: 'Billing' });
    const [req] = seen;
    expect(req!.method).toBe('POST');
    expect(JSON.parse(req!.body)).toEqual({ name: 'Support', description: 'Billing' });
    expect(req!.headers['x-lorikeet-signature']).toBe(generateSignature(req!.body, 'test-secret'));
    expect(req!.headers.authorization).toBe('Bearer test-client');
  });

  it('tags each request with its client source and version', async () => {
    await client().concierges.get('cng_1');
    expect(seen[0]!.headers['x-lorikeet-client-source']).toBe(`sdk-node/${VERSION}`);
  });

  it('queries an SLA measure through Insights', async () => {
    const period = {
      focusMetric: 'sla_attainment' as const,
      groupBy: 'day' as const,
      startDate: '2026-01-01T00:00:00+11:00',
      endDate: '2026-02-01T00:00:00+11:00',
      timeZone: 'Australia/Sydney',
    };
    reply = () => ({
      body: JSON.stringify({
        focusMetric: period.focusMetric,
        groupBy: period.groupBy,
        rows: [{ dimensionValue: 'first_reply', value: 0.8 }],
      }),
    });
    const report = await client().insights.metrics(period);
    expect(report.rows[0]?.value).toBe(0.8);
    const request = seen[0]!;
    const url = new URL(request.url, baseURL);
    expect(request.method).toBe('GET');
    expect(url.pathname).toBe('/v1/insights/metrics');
    expect(Object.fromEntries(url.searchParams)).toEqual(period);
    expect(request.headers['x-lorikeet-signature']).toBe(generateSignature('', 'test-secret'));
  });

  it('signs a read with the signature of an empty body', async () => {
    await client().concierges.get('cng_1');
    expect(seen[0]!.method).toBe('GET');
    expect(seen[0]!.headers['x-lorikeet-signature']).toBe(generateSignature('', 'test-secret'));
  });

  it('retries a write with the same Idempotency-Key', async () => {
    reply = () =>
      seen.length === 1 ?
        { status: 503, headers: { 'retry-after-ms': '1' }, body: '{"error":"busy"}' }
      : { body: '{"id":"sk_1"}' };
    await client().skills.create({ name: 'Refunds', description: 'Refund requests', instructions: 'x' });
    const keys = seen.map((s) => s.headers['idempotency-key']);
    expect(keys).toHaveLength(2);
    expect(keys[0]).toMatch(/^lorikeet-node-/);
    expect(keys[1]).toBe(keys[0]);
  });

  it('keeps one Idempotency-Key when a request sets its own maxRetries', async () => {
    reply = () =>
      seen.length === 1 ?
        { status: 503, headers: { 'retry-after-ms': '1' }, body: '{"error":"busy"}' }
      : { body: '{"id":"sk_1"}' };
    await client({ maxRetries: 0 }).skills.create(
      { name: 'Refunds', description: 'Refund requests', instructions: 'x' },
      { maxRetries: 1 },
    );
    const keys = seen.map((s) => s.headers['idempotency-key']);
    expect(keys).toHaveLength(2);
    expect(keys[1]).toBe(keys[0]);
  });

  it('lets a request turn retries off', async () => {
    reply = () => ({ status: 503, body: '{"error":"busy"}' });
    await expect(client().concierges.get('cng_1', {}, { maxRetries: 0 })).rejects.toBeInstanceOf(
      LorikeetError,
    );
    expect(seen).toHaveLength(1);
  });

  it('does not retry when maxRetries is 0, and throws a LorikeetError', async () => {
    reply = () => ({ status: 503, body: '{"error":"busy"}' });
    await expect(client({ maxRetries: 0 }).concierges.get('cng_1')).rejects.toBeInstanceOf(LorikeetError);
    expect(seen).toHaveLength(1);
  });

  it('streams conversation events', async () => {
    reply = () => ({
      headers: { 'content-type': 'text/event-stream' },
      body:
        'id: 1-0\nevent: message.delta\ndata: {"type":"message.delta","conversationId":"c1"}\n\n' +
        'id: 2-0\nevent: conversation.updated\ndata: {"type":"conversation.updated","conversationId":"c1"}\n\n',
    });
    const types: string[] = [];
    for await (const evt of await client().conversations.streamEvents('c1')) {
      types.push(evt.type);
      if (types.length === 2) break; // the stream reconnects until the caller stops reading
    }
    expect(types).toEqual(['message.delta', 'conversation.updated']);
    expect(seen[0]!.url).toBe('/v1/conversation/c1/events');
  });

  it('reconnects a closed event stream with Last-Event-ID', async () => {
    reply = (req) => ({
      headers: { 'content-type': 'text/event-stream' },
      body:
        req.headers['last-event-id'] === '1-0' ?
          'id: 2-0\nevent: conversation.closed\ndata: {"type":"conversation.closed","conversationId":"c1"}\n\n'
        : 'retry: 1\nid: 1-0\nevent: message.delta\ndata: {"type":"message.delta","conversationId":"c1"}\n\n',
    });
    const types: string[] = [];
    for await (const evt of await client().conversations.streamEvents('c1')) {
      types.push(evt.type);
      if (evt.type === 'conversation.closed') break;
    }
    expect(types).toEqual(['message.delta', 'conversation.closed']);
    expect(seen[1]!.headers['last-event-id']).toBe('1-0');
    expect(seen[1]!.headers['x-lorikeet-signature']).toBe(generateSignature('', 'test-secret'));
  });

  it('polls a chat until the agent replies', async () => {
    let gets = 0;
    reply = (req) => {
      if (req.method === 'POST') return { body: '{"conversationId":"c1"}' };
      gets++;
      return {
        body: JSON.stringify({ conversationId: 'c1', latestMessageType: gets < 2 ? 'USER' : 'BOT_RESPONSE' }),
      };
    };
    jest.useFakeTimers({ doNotFake: ['setImmediate', 'nextTick', 'queueMicrotask'] });
    const done = client().conversations.chat.message({ conversationId: 'c1', message: 'hi' });
    await jest.advanceTimersByTimeAsync(2_500);
    jest.useRealTimers();
    await expect(done).resolves.toMatchObject({ latestMessageType: 'BOT_RESPONSE' });
  });
});

describe('generateSignature', () => {
  it('is base64url HMAC-SHA256 of the payload', () => {
    expect(generateSignature('{"a":1}', 'secret')).toBe('qp4uNXX11wmLbKzNeQiIw21f22M0KnO62i1qUXR6hJQ=');
  });
});
