#!/usr/bin/env node
// Gate: every v3 method (fern/v3-api.md) exists in the Fern-generated client under its 4.1
// name (scripts/fern-renames.mjs), with the same number of positional path arguments.
//
// Usage: node scripts/fern-parity.mjs .fern-out/ts

import fs from 'node:fs';
import path from 'node:path';
import { v3Methods } from './fern-v3-methods.mjs';
import { v41Name } from './fern-renames.mjs';

const root = process.argv[2] ?? '.fern-out/ts';
/** Known gaps, with the reason. Remove an entry when it is fixed. */
const ALLOWED = {
  'ingest.submit': 'v3 takes only workflowId; the route has 4 path parameters',
  'ingest.test': 'POST /ingest/test/{toolId} is not served by the API, so v4 removes it',
};

let pass = 0;
let allowed = 0;
const fail = [];
for (const m of v3Methods()) {
  const key = `${m.group.join('.')}.${m.method}`;
  const [group, method] = v41Name(m.group, m.method);
  const file = path.join(root, 'api/resources', group.join('/resources/'), 'client/Client.ts');
  const src = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const sig = src.match(new RegExp(`public (?:async )?${method}\\(([^)]*)\\)`));
  const positional =
    sig?.[1]
      .split(',')
      .map((p) => p.trim().split(/[?:]/)[0])
      .filter((p) => p && p !== 'request' && p !== 'requestOptions') ?? [];
  const why =
    !sig ? 'missing'
    : positional.length !== m.positional.length ? `positional args v3 [${m.positional}] v4 [${positional}]`
    : null;
  if (!why) pass++;
  else if (ALLOWED[key] && ++allowed) console.log(`allowed  ${key}: ${ALLOWED[key]}`);
  else fail.push(`${key} (${m.http} ${m.path}): ${why}`);
}
console.log(`${pass} of ${pass + fail.length + allowed} v3 methods match v4`);
if (fail.length) {
  console.error(fail.join('\n'));
  process.exit(1);
}
