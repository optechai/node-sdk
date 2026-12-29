#!/usr/bin/env node
// Writes fern/code-samples.json: the Node SDK call for each public operation, keyed by
// "method path". The docs put it in the spec as x-codeSamples, so the API reference
// shows SDK code next to "Try it".
//
// The names come from fern/openapi-overrides.yml (scripts/fern-names.mjs) and the
// calls from the usage blocks that Fern writes in api.md.
//
// Usage: node scripts/fern-code-samples.mjs fern/openapi-overrides.yml api.md > fern/code-samples.json

import fs from 'node:fs';

const [overridesPath, apiPath] = process.argv.slice(2);

/** `list-history` -> `listHistory`. */
const camel = (s) => s.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase());

/** "method path" -> "group.path.method", from the generated overrides file. */
const operations = new Map();
let path;
let method;
let group;
for (const line of fs.readFileSync(overridesPath, 'utf8').split('\n')) {
  let m;
  if ((m = line.match(/^ {2}"(.+)":$/))) path = m[1];
  else if ((m = line.match(/^ {4}(get|post|put|patch|delete):$/))) method = m[1];
  else if ((m = line.match(/^ {6}x-fern-sdk-group-name: \[(.*)\]$/)))
    group = m[1].split(', ').filter(Boolean);
  else if ((m = line.match(/^ {6}x-fern-sdk-method-name: (.+)$/))) {
    operations.set(`${method} ${path}`, [...group, camel(m[1])].join('.'));
  }
}

/** "group.path.method" -> the usage code that Fern wrote for it. */
const usages = new Map();
const api = fs.readFileSync(apiPath, 'utf8');
for (const block of api.split('<details><summary><code>').slice(1)) {
  // A method with no group is `client.<a ...>whoami</a>`.
  const name = block.match(/^client\.(?:([\w.]+?)\.)?<a [^>]*>(\w+)<\/a>/);
  const code = block.match(/#### 🔌 Usage[\s\S]*?```typescript\n([\s\S]*?)\n```/);
  if (name && code) usages.set([name[1], name[2]].filter(Boolean).join('.'), code[1].trim());
}

const HEADER = "import Lorikeet from '@lorikeetai/node-sdk';\n\nconst client = new Lorikeet();\n\n";
const samples = {};
const missing = [];
for (const [operation, name] of [...operations].sort(([a], [b]) => a.localeCompare(b))) {
  const usage = usages.get(name);
  if (!usage) {
    missing.push(`${operation} (${name})`);
    continue;
  }
  samples[operation] = [{ lang: 'typescript', label: 'Node SDK', source: HEADER + usage }];
}
if (missing.length) {
  console.error(`No usage in ${apiPath} for: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(JSON.stringify(samples, null, 2));
