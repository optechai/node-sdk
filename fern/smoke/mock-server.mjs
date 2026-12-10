// Mock Lorikeet API: verifies Bearer client id and x-lorikeet-signature over the raw body,
// or a Bearer access token from the mock `lorikeet auth login` (POST /v1/oauth/cli/token).
import http from 'node:http';
import { createHash, createHmac } from 'node:crypto';
const SECRET = 'test-secret';
const sign = (b) =>
  createHmac('sha256', SECRET).update(b).digest('base64').replace(/\+/g, '-').replace(/\//g, '_');
// The fake browser posts the authorize URL here, as the approval page would.
const codes = new Map(); // code -> { challenge, redirectUri }
const accessTokens = new Set();
const refreshTokens = new Set();
let issued = 0;
const json = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};
const approve = (raw, res) => {
  const url = new URL(new URLSearchParams(raw.toString()).get('url'));
  const p = url.searchParams;
  const redirect = new URL(p.get('redirect_uri'));
  const valid =
    url.pathname === '/cli/authorize' &&
    p.get('client_id') === 'lorikeet-cli' &&
    p.get('response_type') === 'code' &&
    p.get('code_challenge_method') === 'S256' &&
    p.get('scope') === 'api api:full' &&
    redirect.hostname === '127.0.0.1' &&
    redirect.pathname === '/callback';
  if (!valid) return json(res, 400, { error: 'invalid_request', url: url.toString() });
  const code = `code-${codes.size + 1}`;
  codes.set(code, { challenge: p.get('code_challenge'), redirectUri: p.get('redirect_uri') });
  redirect.searchParams.set('code', code);
  redirect.searchParams.set('state', p.get('state'));
  res.writeHead(200, { 'content-type': 'text/plain' });
  res.end(redirect.toString());
};
const issue = (res) => {
  issued += 1;
  const access = `cli-access-${issued}`;
  const refresh = `cli-refresh-${issued}`;
  accessTokens.add(access);
  refreshTokens.add(refresh);
  // Expires at once, so the next command refreshes.
  json(res, 200, {
    access_token: access,
    token_type: 'Bearer',
    expires_in: 1,
    refresh_token: refresh,
    scope: 'api',
  });
};
const token = (raw, res) => {
  const f = new URLSearchParams(raw.toString());
  if (f.get('client_id') !== 'lorikeet-cli') return json(res, 401, { error: 'invalid_client' });
  if (f.get('grant_type') === 'authorization_code') {
    const entry = codes.get(f.get('code'));
    codes.delete(f.get('code'));
    const challenge = createHash('sha256')
      .update(f.get('code_verifier') ?? '')
      .digest('base64url');
    if (!entry || entry.challenge !== challenge || entry.redirectUri !== f.get('redirect_uri')) {
      return json(res, 400, { error: 'invalid_grant' });
    }
    return issue(res);
  }
  if (f.get('grant_type') === 'refresh_token' && refreshTokens.delete(f.get('refresh_token'))) {
    return issue(res);
  }
  return json(res, 400, { error: 'invalid_grant' });
};
http
  .createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks);
      if (req.url === '/test/approve') return approve(raw, res);
      if (req.url === '/v1/oauth/cli/token') return token(raw, res);
      const bearer = req.headers.authorization?.replace(/^Bearer /, '');
      const ok =
        (req.headers['x-lorikeet-signature'] === sign(raw) && bearer === 'test-client') ||
        (accessTokens.has(bearer) && req.headers['x-lorikeet-signature'] === undefined);
      console.log(
        JSON.stringify({
          method: req.method,
          url: req.url,
          body: raw.toString(),
          sig: req.headers['x-lorikeet-signature'],
          bearer: bearer?.startsWith('cli-') ? bearer : undefined,
          valid: ok,
        }),
      );
      if (!ok) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'bad signature' }));
      }
      if (req.url.includes('/events')) {
        res.writeHead(200, { 'content-type': 'text/event-stream' });
        res.write(
          'id: 1-0\nevent: message.created\ndata: {"type":"message.delta","conversationId":"c1"}\n\n',
        );
        res.write(
          'id: 2-0\nevent: message.created\ndata: {"type":"message.created","conversationId":"c1","createdAt":"2026-12-08T00:00:00Z","data":{"id":"m1","role":"agent","content":"","pending":false,"createdAt":"2026-12-08T00:00:00Z","attachments":[]}}\n\n',
        );
        res.end();
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ id: 'cng_1', name: 'echo', echo: raw.toString() }));
    });
  })
  .listen(4010, () => console.log('mock on 4010'));
