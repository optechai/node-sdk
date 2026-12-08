// Gate: generated v4 signs requests and streams SSE. Start fern/smoke/mock-server.mjs first.
// Usage: npx tsx fern/smoke/sdk.mts
import { LorikeetClient } from '../../.fern-out/ts/index.ts';
import { signingFetch } from '../ts/signing-fetch.ts';

const client = new LorikeetClient({
  baseUrl: 'http://localhost:4010',
  token: 'test-client',
  lorikeetSignature: '',
  fetch: signingFetch('test-secret'),
});
const assert = (ok: unknown, what: string) => {
  if (!ok) throw new Error(`FAIL ${what}`);
  console.log(`PASS ${what}`);
};
const created = (await client.concierges.create({ name: 'Support', description: 'Billing' })) as any;
assert(created.echo.includes('Support'), 'POST signed');
assert(await client.concierges.get('cng_1'), 'GET signed');
assert(
  ((await client.concierges.update('cng_1', { name: 'S2' })) as any).echo.includes('S2'),
  'PATCH signed',
);
const events = [];
for await (const evt of await client.conversation.streamEvents('c1')) events.push(evt.type);
assert(events.join() === 'message.delta,message.created', 'SSE streamEvents');
