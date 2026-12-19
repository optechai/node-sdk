import { Inbox, Lorikeet } from '../src/index.js';
import { inboxActions } from '../src/inbox.js';

function transport(result: object) {
  return jest.fn(async (url: RequestInfo | URL, init?: RequestInit) => {
    if (String(url).endsWith('/token')) return Response.json({ access_token: 'test-token' });
    const request = JSON.parse(String(init?.body));
    if (request.method === 'initialize')
      return Response.json(
        { id: 1, result: { protocolVersion: '2025-11-25' } },
        { headers: { 'Mcp-Session-Id': 'session' } },
      );
    expect(init?.headers).toMatchObject({
      Authorization: 'Bearer test-token',
      'Mcp-Session-Id': 'session',
      'MCP-Protocol-Version': '2025-11-25',
    });
    if (request.method === 'notifications/initialized') return new Response(null, { status: 202 });
    expect(request.method).toBe('tools/call');
    return Response.json({ id: 2, result });
  });
}

it.each(Object.entries(inboxActions))('routes %s with its own scope', async (action, [name, scope]) => {
  const send = transport({ structuredContent: { ok: true } });
  const sdk = new Lorikeet({ clientID: 'id', clientSecret: 'secret', fetch: send });
  await expect(sdk.inbox.call(action as keyof typeof inboxActions)).resolves.toEqual({ ok: true });
  expect((send.mock.calls[0]?.[1]?.body as URLSearchParams).get('scope')).toBe(scope);
  expect(JSON.parse(String(send.mock.calls[3]?.[1]?.body)).params).toEqual({
    name,
    arguments: action === 'list' ? { view: 'team' } : {},
  });
});

it('keeps personal writes on user OAuth and never retries a refusal', async () => {
  const send = transport({ isError: true, content: [{ type: 'text', text: 'Forbidden' }] });
  const input = { ticket_id: 'ticket', watching: false };
  await expect(new Inbox({ accessToken: 'test-token', fetch: send }).call('save', input)).rejects.toThrow(
    'Forbidden',
  );
  expect(send).toHaveBeenCalledTimes(3);
  expect(JSON.parse(String(send.mock.calls[2]?.[1]?.body)).params.arguments).toEqual(input);
});
