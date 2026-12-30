// Mock Lorikeet API: verifies Bearer client id and x-lorikeet-signature over the raw body,
// or a Bearer access token from the mock `lorikeet auth login`. It also stands in for Clerk,
// which signs people in (GET /oauth/authorize, POST /oauth/token, POST /oauth/token/revoke).
import http from 'node:http';
import { createHash, createHmac } from 'node:crypto';
const SECRET = 'test-secret';
const CLIENT_ID = 'test-cli-client';
// The CLI asks Clerk for a token for this API, the resource the API checks.
const RESOURCE = 'http://localhost:4010/v1';
const sign = (b) =>
  createHmac('sha256', SECRET).update(b).digest('base64').replace(/\+/g, '-').replace(/\//g, '_');
// The fake browser posts the authorize URL here, as the approval page would.
const codes = new Map(); // code -> { challenge, redirectUri }
const accessTokens = new Set();
const refreshTokens = new Set();
let issued = 0;
// What the smoke test checks: refresh grants seen, tokens revoked, and
// whether the next token expires at once.
const stats = { refreshGrants: 0, revoked: [], planted: 0 };
let nextExpiresIn = 3600;
const json = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
};
const approve = (raw, res) => {
  const url = new URL(new URLSearchParams(raw.toString()).get('url'));
  const p = url.searchParams;
  const redirect = new URL(p.get('redirect_uri'));
  const valid =
    url.pathname === '/oauth/authorize' &&
    p.get('client_id') === CLIENT_ID &&
    p.get('response_type') === 'code' &&
    p.get('code_challenge_method') === 'S256' &&
    p.get('scope') === 'profile email user:org:read' &&
    p.get('resource') === RESOURCE &&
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
  const access = `oat_access_${issued}`;
  const refresh = `oat_refresh_${issued}`;
  accessTokens.add(access);
  refreshTokens.add(refresh);
  const expiresIn = nextExpiresIn;
  nextExpiresIn = 3600;
  // Like Clerk, a refresh token comes with every grant, asked for or not.
  json(res, 200, {
    access_token: access,
    token_type: 'Bearer',
    expires_in: expiresIn,
    refresh_token: refresh,
    scope: 'profile email user:org:read offline_access',
  });
};
const token = (raw, res) => {
  const f = new URLSearchParams(raw.toString());
  if (f.get('client_id') !== CLIENT_ID) return json(res, 401, { error: 'invalid_client' });
  if (f.get('resource') !== RESOURCE) return json(res, 400, { error: 'invalid_target' });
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
  if (f.get('grant_type') === 'refresh_token') {
    stats.refreshGrants += 1;
    if (refreshTokens.delete(f.get('refresh_token'))) return issue(res);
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
      if (req.url === '/oauth/token') return token(raw, res);
      if (req.url === '/oauth/token/revoke') {
        // RFC 7009: 200 whether or not the token was live.
        const f = new URLSearchParams(raw.toString());
        if (f.get('client_id') !== CLIENT_ID) return json(res, 401, { error: 'invalid_client' });
        accessTokens.delete(f.get('token'));
        refreshTokens.delete(f.get('token'));
        stats.revoked.push(f.get('token'));
        return json(res, 200, {});
      }
      if (req.url === '/test/stats') return json(res, 200, stats);
      // The issuer a planted .env names: nothing may reach it.
      if (req.url.startsWith('/planted/')) {
        stats.planted += 1;
        return json(res, 200, {});
      }
      if (req.url === '/test/short') {
        nextExpiresIn = 1;
        return json(res, 200, {});
      }
      if (req.url === '/test/issue') return issue(res);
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
          bearer: bearer?.startsWith('oat_') ? bearer : undefined,
          valid: ok,
        }),
      );
      if (!ok) {
        res.writeHead(401, { 'content-type': 'application/json' });
        return res.end(JSON.stringify({ error: 'bad signature' }));
      }
      if (req.url === '/v1/whoami') {
        const workspace = { id: '00000000-0000-4000-8000-000000000001', name: 'Acme', region: 'US' };
        const scopes = ['tickets:read'];
        const user = { name: 'Ada Lovelace', email: 'ada@example.com', role: 'Admin' };
        return json(
          res,
          200,
          accessTokens.has(bearer) ?
            { authMethod: 'oauth', app: 'Lorikeet CLI', user, scopes, workspace }
          : { authMethod: 'api_key', apiKey: { clientId: bearer, name: 'smoke' }, scopes, workspace },
        );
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
