// Differential test: call every v3 method (api.md) through SDK v3 (src/) and the
// v4 (src/) against one recording mock server, then compare
// the HTTP request each one sends (method, path, query, JSON body, valid signature)
// and the value each one returns.
// Usage: npx tsx fern/compare/v3-vs-v4.mts [report.json]
import http from 'node:http';
import fs from 'node:fs';
import { createHmac } from 'node:crypto';
import { Lorikeet } from 'node-sdk-v3';
import { Lorikeet as LorikeetV4 } from '../../src/index.ts';
import { v3Methods } from '../../scripts/fern-v3-methods.mjs';
import { v41Name } from '../../scripts/fern-renames.mjs';

const SECRET = 'test-secret';
const sign = (b: Buffer) =>
  createHmac('sha256', SECRET).update(b).digest('base64').replace(/\+/g, '-').replace(/\//g, '_');

type Seen = {
  method: string;
  path: string;
  query: Record<string, string>;
  body: unknown;
  signed: boolean;
  auth: string;
};
let seen: Seen[] = [];
const RESPONSE = { id: 'res_1', name: 'fixture', data: [{ id: 'a' }], nextCursor: null };
const spec = JSON.parse(fs.readFileSync(new URL('../openapi.json', import.meta.url), 'utf8'));
// Reply as the spec declares: an operation whose success response has no content gets 204.
let noContent = false;

const resolve = (s: any): any => (s?.$ref ? resolve(spec.components.schemas[s.$ref.split('/').pop()]) : s);
function sample(schema: any, depth = 0, all = false): any {
  const s = resolve(schema);
  if (!s || depth > 4) return undefined;
  if (s.example !== undefined) return s.example;
  if (s.enum) return s.enum[0];
  if (s.oneOf || s.anyOf) return sample((s.oneOf ?? s.anyOf)[0], depth + 1, all);
  if (s.allOf?.length === 1) return sample(s.allOf[0], depth + 1, all);
  if (s.allOf) return Object.assign({}, ...s.allOf.map((x: any) => sample(x, depth + 1)));
  if (s.type === 'object' || s.properties) {
    const out: any = {};
    // Top level: every field, so both SDKs must carry each one. Nested: required fields only.
    const keys = all ? Object.keys(s.properties ?? {}) : s.required ?? [];
    for (const k of keys) out[k] = sample(s.properties?.[k], depth + 1);
    return out;
  }
  if (s.type === 'array') return [sample(s.items, depth + 1)].filter((x) => x !== undefined);
  if (s.type === 'integer' || s.type === 'number') return 5;
  if (s.type === 'boolean') return true;
  if (s.format === 'uuid') return '00000000-0000-4000-8000-000000000000';
  return 'sample';
}
/** Spec-valid params for an operation: its query parameters and the required body fields. */
function paramsFor(http: string, path: string) {
  const op = spec.paths[path]?.[http];
  if (!op) return {};
  const out: any = {};
  for (const p of op.parameters ?? []) if (p.in === 'query') out[p.name] = sample(p.schema);
  const body = op.requestBody?.content?.['application/json']?.schema;
  if (body) Object.assign(out, sample(body, 0, true));
  const ok = Object.entries(op.responses ?? {}).find(([c]) => c.startsWith('2'));
  noContent = !ok || !(ok[1] as any).content;
  return out;
}

const server = http.createServer((req, res) => {
  const chunks: Buffer[] = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const raw = Buffer.concat(chunks);
    const url = new URL(req.url!, 'http://x');
    seen.push({
      method: req.method!,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      body: raw.length ? JSON.parse(raw.toString()) : undefined,
      signed: req.headers['x-lorikeet-signature'] === sign(raw),
      auth: String(req.headers.authorization),
      idem: typeof req.headers['idempotency-key'] === 'string',
    });
    if (noContent) {
      res.writeHead(204);
      return res.end();
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify(RESPONSE));
  });
});
await new Promise<void>((r) => server.listen(4020, r));
const baseURL = 'http://localhost:4020';

const v3 = new Lorikeet({ clientID: 'cid', clientSecret: SECRET, baseURL, maxRetries: 0 });
// Same constructor call as v3: only the import changes.
const v4 = new LorikeetV4({ clientID: 'cid', clientSecret: SECRET, baseURL, maxRetries: 0 });

const pick = (root: any, group: string[]) => group.reduce((o, k) => o?.[k], root);

const rows = [];
for (const m of v3Methods()) {
  const key = `${m.group.join('.')}.${m.method}`;
  const ids = m.positional.map((_: string, i: number) => `id_${i}`);
  const params = paramsFor(m.http, m.path);
  const call = async (client: any, label: string) => {
    // v4 has the 4.1 names (scripts/fern-renames.mjs).
    const [group, method] = label === 'v3' ? [m.group, m.method] : v41Name(m.group, m.method);
    seen = [];
    let value: unknown;
    let error: string | undefined;
    try {
      const fn = pick(client, group)?.[method];
      if (!fn) throw new Error('method missing');
      value = await fn.call(pick(client, group), ...ids, ...(Object.keys(params).length ? [params] : []));
      // A v4 list method returns a page (x-fern-pagination). Its response is the v3 return value.
      if (label === 'v4' && value && typeof value === 'object' && Symbol.asyncIterator in value) {
        value = (value as { response: unknown }).response;
      }
    } catch (e: any) {
      error = `${label}: ${e?.message ?? e}`.slice(0, 160);
    }
    return { req: seen[0], value, error };
  };
  const a = await call(v3, 'v3');
  const b = await call(v4, 'v4');
  const diffs: string[] = [];
  if (a.error || b.error) diffs.push([a.error, b.error].filter(Boolean).join(' | '));
  else {
    if (a.req?.method !== b.req?.method) diffs.push(`method ${a.req?.method} vs ${b.req?.method}`);
    if (a.req?.path !== b.req?.path) diffs.push(`path ${a.req?.path} vs ${b.req?.path}`);
    if (JSON.stringify(a.req?.query) !== JSON.stringify(b.req?.query))
      diffs.push(`query ${JSON.stringify(a.req?.query)} vs ${JSON.stringify(b.req?.query)}`);
    if (JSON.stringify(a.req?.body) !== JSON.stringify(b.req?.body))
      diffs.push(`body ${JSON.stringify(a.req?.body)} vs ${JSON.stringify(b.req?.body)}`);
    if (!a.req?.signed || !b.req?.signed) diffs.push(`signed v3=${a.req?.signed} v4=${b.req?.signed}`);
    if (a.req?.idem !== b.req?.idem) diffs.push(`idempotency-key v3=${a.req?.idem} v4=${b.req?.idem}`);
    if (a.req?.auth !== b.req?.auth) diffs.push(`auth ${a.req?.auth} vs ${b.req?.auth}`);
    // A void method returns null in v3 and undefined in v4.
    if (JSON.stringify(a.value ?? null) !== JSON.stringify(b.value ?? null))
      diffs.push(
        `return ${JSON.stringify(a.value)?.slice(0, 60)} vs ${JSON.stringify(b.value)?.slice(0, 60)}`,
      );
  }
  rows.push({ key, route: `${m.http.toUpperCase()} ${m.path}`, same: diffs.length === 0, diffs });
}
server.close();

const same = rows.filter((r) => r.same).length;
console.log(`${same} of ${rows.length} v3 methods send the same request and return the same value in v4`);
for (const r of rows.filter((r) => !r.same)) console.log(`DIFF ${r.key} (${r.route}): ${r.diffs.join('; ')}`);
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(rows, null, 2));

// Known differences, listed in fern/MIGRATION-v4.md. Any other difference fails the run.
const KNOWN = ['ingest.submit', 'authConfigs.update', 'ingest.test'];
const unexpected = rows.filter((r) => !r.same && !KNOWN.includes(r.key));
if (unexpected.length) process.exit(1);
