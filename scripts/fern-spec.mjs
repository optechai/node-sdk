#!/usr/bin/env node
// Adds operations to the spec snapshot (fern/openapi.json) from the server's live spec
// (GET https://api.lorikeetcx.ai/api-json).
//
// The snapshot comes from optechai/docs api-reference/openapi.json. It is the only spec with
// complete request bodies and query parameters for the config API: the server's /api-json
// leaves them out for /v1/concierges, /v1/skills, /v1/tools and the other config routes.
// The docs spec does not have every public route, so the routes in ADD come from the server.
//
// Usage: node scripts/fern-spec.mjs <server-openapi.json>
import fs from 'node:fs';

/** "method path" -> request body schema to use in place of the server's schema (null = keep it). */
const ADD = {
  // CSAT and title. The server body is an anyOf that encodes field rules; the server checks
  // those rules, so the SDK sends the plain object (an anyOf body becomes { body } in Fern).
  'patch /v1/conversation/{conversationId}': { $ref: '#/components/schemas/ConversationUpdateDTO' },
};

const src = process.argv[2];
if (!src) throw new Error('usage: node scripts/fern-spec.mjs <server-openapi.json>');
const server = JSON.parse(fs.readFileSync(src, 'utf8'));
const out = new URL('../fern/openapi.json', import.meta.url);
const spec = JSON.parse(fs.readFileSync(out, 'utf8'));

const copySchemas = (v) => {
  if (Array.isArray(v)) return v.forEach(copySchemas);
  if (!v || typeof v !== 'object') return;
  if (typeof v.$ref === 'string' && v.$ref.startsWith('#/components/schemas/')) {
    const name = v.$ref.split('/').pop();
    if (!spec.components.schemas[name]) {
      const schema = server.components.schemas[name];
      if (!schema) throw new Error(`server spec has no schema ${name}`);
      spec.components.schemas[name] = schema;
      copySchemas(schema);
    }
  }
  Object.values(v).forEach(copySchemas);
};

for (const [key, body] of Object.entries(ADD)) {
  const [method, path] = key.split(' ');
  const op = structuredClone(server.paths[path]?.[method]);
  if (!op) throw new Error(`server spec has no ${key}`);
  if (body) op.requestBody.content['application/json'].schema = body;
  copySchemas(op);
  spec.paths[path] = { ...spec.paths[path], [method]: op };
}

fs.writeFileSync(out, JSON.stringify(spec, null, 2) + '\n');
console.log(
  `fern/openapi.json: ${Object.keys(spec.paths).length} paths; added ${Object.keys(ADD).join(', ')}`,
);
