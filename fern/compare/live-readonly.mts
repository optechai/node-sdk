// Live, read-only: run the same list and get calls through v3 and v4 against a real
// workspace and compare the parsed results. Sends GET requests only.
// Usage: LORIKEET_CLIENT_ID=... LORIKEET_CLIENT_SECRET=... npx tsx fern/compare/live-readonly.mts
import { Lorikeet as V3 } from 'node-sdk-v3';
import { Lorikeet as V4 } from '../../src/index.ts';

const opts = { maxRetries: 1 };
const v3: any = new V3(opts);
const v4: any = new V4(opts);
const LISTS = [
  'brands',
  'concierges',
  'skills',
  'guardrails',
  'tools',
  'apis',
  'authConfigs',
  'channels',
  'outcomes',
  'simulations',
];
// A list returns an array or an object with one array field ({ brands: [...] }, { keys: [...] }).
const items = (r: any): any[] =>
  Array.isArray(r) ? r : (Object.values(r ?? {}).find((v) => Array.isArray(v)) as any[]) ?? [];
// These lists need a Concierge ID.
const NEEDS_CONCIERGE = new Set(['outcomes', 'simulations']);
let conciergeId: string | undefined;
const deepSort = (x: any): any =>
  Array.isArray(x) ? x.map(deepSort)
  : x && typeof x === 'object' ?
    Object.fromEntries(
      Object.keys(x)
        .sort()
        .map((k) => [k, deepSort(x[k])]),
    )
  : x;

let same = 0;
let total = 0;
async function compare(label: string, a: () => Promise<any>, b: () => Promise<any>) {
  total++;
  let ra: any, rb: any, ea: any, eb: any;
  try {
    ra = await a();
  } catch (e: any) {
    ea = `${e?.status ?? e?.statusCode} ${e?.message}`.slice(0, 120);
  }
  try {
    rb = await b();
    // A v4 list method returns a page. Its response is the v3 return value.
    if (rb && typeof rb === 'object' && Symbol.asyncIterator in rb) rb = rb.response;
  } catch (e: any) {
    eb = `${e?.status ?? e?.statusCode} ${e?.message}`.slice(0, 120);
  }
  const ok =
    ea || eb ?
      ea?.split(' ')[0] === eb?.split(' ')[0]
    : JSON.stringify(deepSort(ra)) === JSON.stringify(deepSort(rb));
  if (ok) same++;
  console.log(
    `${ok ? 'SAME' : 'DIFF'} ${label}${
      ea || eb ? ` v3=[${ea ?? 'ok'}] v4=[${eb ?? 'ok'}]` : ` (${items(ra).length || 1} item(s))`
    }`,
  );
  return ra;
}

for (const r of LISTS) {
  const params = NEEDS_CONCIERGE.has(r) ? { conciergeId } : undefined;
  if (params && !conciergeId) {
    console.log(`SKIP ${r}.list (no Concierge in this workspace)`);
    continue;
  }
  const list = await compare(
    `${r}.list`,
    () => v3[r].list(params),
    () => v4[r].list(params),
  );
  const first = items(list)[0];
  if (r === 'concierges') conciergeId = first?.id;
  if (first?.id)
    await compare(
      `${r}.get`,
      () => v3[r].get(first.id),
      () => v4[r].get(first.id),
    );
  if (first?.id && v3[r].listVersions)
    await compare(
      `${r}.listVersions`,
      () => v3[r].listVersions(first.id),
      () => v4[r].listVersions(first.id),
    );
}
await compare(
  'apiKeys.list',
  () => v3.apiKeys.list(),
  () => v4.apiKeys.list(),
);
console.log(`${same} of ${total} live read-only calls return the same result in v3 and v4`);
