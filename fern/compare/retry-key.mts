// Check: a retried write reuses its Idempotency-Key in v3 and v4.
// Usage: npx tsx fern/compare/retry-key.mts
import http from 'node:http';
import { Lorikeet as V3 } from '../../src/client.ts';
import { Lorikeet as V4 } from '../ts/Lorikeet.ts';

let keys: string[] = [];
const server = http.createServer((req, res) => {
  req.resume();
  req.on('end', () => {
    keys.push(String(req.headers['idempotency-key']));
    const fail = keys.length === 1;
    res.writeHead(fail ? 503 : 200, { 'content-type': 'application/json', 'retry-after-ms': '10' });
    res.end(JSON.stringify(fail ? { error: 'busy' } : { id: 'sk_1' }));
  });
});
await new Promise<void>((r) => server.listen(4040, r));
const o = { clientID: 'c', clientSecret: 's', baseURL: 'http://localhost:4040', maxRetries: 2 };
let failed = false;
for (const [name, client] of [
  ['v3', new V3(o)],
  ['v4', new V4(o)],
] as const) {
  keys = [];
  await (client as any).skills.create({ name: 'Refunds', instructions: 'x' });
  const ok = keys.length === 2 && keys[0] === keys[1] && keys[0] !== 'undefined';
  failed ||= !ok;
  console.log(
    `${ok ? 'PASS' : 'FAIL'} ${name}: ${keys.length} attempts, same Idempotency-Key: ${keys[0] === keys[1]}`,
  );
}
server.close();
process.exit(failed ? 1 : 0);
