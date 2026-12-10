// Mock Lorikeet API: verifies Bearer client id and x-lorikeet-signature over the raw body.
import http from 'node:http';
import { createHmac } from 'node:crypto';
const SECRET = 'test-secret';
const sign = (b) =>
  createHmac('sha256', SECRET).update(b).digest('base64').replace(/\+/g, '-').replace(/\//g, '_');
http
  .createServer((req, res) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const raw = Buffer.concat(chunks);
      const ok =
        req.headers['x-lorikeet-signature'] === sign(raw) &&
        req.headers.authorization === 'Bearer test-client';
      console.log(
        JSON.stringify({
          method: req.method,
          url: req.url,
          body: raw.toString(),
          sig: req.headers['x-lorikeet-signature'],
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
