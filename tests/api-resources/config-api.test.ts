import Lorikeet, { generateSignature } from '@lorikeetai/node-sdk';

type Call = { method: string; url: URL; headers: Headers; body: string | undefined };

function clientWith(responses: Array<{ status: number; body?: unknown }>) {
  const calls: Call[] = [];
  const client = new Lorikeet({
    clientID: 'client-id',
    clientSecret: 'secret',
    baseURL: 'http://lorikeet.test',
    maxRetries: 2,
    fetch: async (input: any, init: any) => {
      const body = typeof init?.body === 'string' ? init.body : undefined;
      calls.push({
        method: init.method,
        url: new URL(String(input)),
        headers: new Headers(init.headers),
        body,
      });
      const next = responses.shift() ?? { status: 200, body: {} };
      return new Response(next.body === undefined ? null : JSON.stringify(next.body), {
        status: next.status,
        headers: { 'content-type': 'application/json' },
      });
    },
  });
  return { client, calls };
}

describe('config API resources', () => {
  test('concierges.get sends ?version and signs the empty body', async () => {
    const { client, calls } = clientWith([{ status: 200, body: { id: 'c1' } }]);
    const concierge = await client.concierges.get('c1', { version: 'live' });
    expect(concierge.id).toBe('c1');
    expect(calls[0]!.method).toBe('GET');
    expect(calls[0]!.url.pathname).toBe('/v1/concierges/c1');
    expect(calls[0]!.url.searchParams.get('version')).toBe('live');
    expect(calls[0]!.headers.get('authorization')).toBe('Bearer client-id');
    expect(calls[0]!.headers.get('x-lorikeet-signature')).toBe(generateSignature(undefined, 'secret'));
    expect(calls[0]!.headers.get('idempotency-key')).toBeNull();
  });

  test('create signs the exact body and sends an Idempotency-Key', async () => {
    const { client, calls } = clientWith([{ status: 201, body: { id: 'c1' } }]);
    await client.concierges.create({ name: 'Support', description: 'Answers questions.' });
    const call = calls[0]!;
    expect(call.method).toBe('POST');
    expect(call.url.pathname).toBe('/v1/concierges');
    expect(JSON.parse(call.body!)).toEqual({ name: 'Support', description: 'Answers questions.' });
    expect(call.headers.get('x-lorikeet-signature')).toBe(generateSignature(call.body, 'secret'));
    expect(call.headers.get('idempotency-key')).toMatch(/^lorikeet-node-/);
  });

  test('a retried POST reuses its Idempotency-Key', async () => {
    const { client, calls } = clientWith([
      { status: 500, body: {} },
      { status: 201, body: { id: 't1' } },
    ]);
    await client.tools.create(
      { type: 'APP_ONLY', name: 'open_settings', description: 'Opens settings.' } as any,
      { idempotencyKey: 'my-key' },
    );
    expect(calls).toHaveLength(2);
    expect(calls.map((c) => c.headers.get('idempotency-key'))).toEqual(['my-key', 'my-key']);
  });

  test('update, publish, discardDraft, listVersions, restore and delete map to their routes', async () => {
    const { client, calls } = clientWith([
      { status: 200, body: {} },
      { status: 200, body: {} },
      { status: 200, body: {} },
      { status: 200, body: { versions: [] } },
      { status: 200, body: {} },
      { status: 204 },
    ]);
    await client.concierges.update('c1', { instructions: 'Hi' });
    await client.concierges.publish('c1', { note: 'v2' });
    await client.guardrails.discardDraft('g1');
    await client.skills.listVersions('s1');
    await client.concierges.restore('c1', { version: 3 });
    await client.channels.delete('ch1');
    expect(calls.map((c) => `${c.method} ${c.url.pathname}`)).toEqual([
      'PATCH /v1/concierges/c1',
      'POST /v1/concierges/c1/publish',
      'POST /v1/guardrails/g1/discard-draft',
      'GET /v1/skills/s1/versions',
      'POST /v1/concierges/c1/restore',
      'DELETE /v1/channels/ch1',
    ]);
  });

  test('list sends filters as query parameters', async () => {
    const { client, calls } = clientWith([{ status: 200, body: { channels: [], nextCursor: null } }]);
    await client.channels.list({ displayName: 'In-app help', mode: 'CHAT', limit: 10 });
    expect(calls[0]!.url.pathname).toBe('/v1/channels');
    expect(Object.fromEntries(calls[0]!.url.searchParams)).toEqual({
      displayName: 'In-app help',
      mode: 'CHAT',
      limit: '10',
    });
  });

  test('every config resource is on the client', () => {
    const { client } = clientWith([]);
    for (const name of [
      'concierges',
      'outcomes',
      'apis',
      'authConfigs',
      'tools',
      'guardrails',
      'channels',
      'brands',
      'skills',
      'simulations',
      'simulationBatches',
    ] as const) {
      expect(client[name]).toBeDefined();
    }
  });

  test('simulationBatches.poll waits until the batch is completed', async () => {
    const { client, calls } = clientWith([
      { status: 200, body: { id: 'b1', status: 'running' } },
      { status: 200, body: { id: 'b1', status: 'completed', passed: 1, total: 1 } },
    ]);
    const batch = await client.simulationBatches.poll('b1', { interval: 1000 });
    expect(batch.status).toBe('completed');
    expect(calls.map((c) => c.url.pathname)).toEqual([
      '/v1/simulation-batches/b1',
      '/v1/simulation-batches/b1',
    ]);
  });
});
