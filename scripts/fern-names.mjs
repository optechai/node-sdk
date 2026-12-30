#!/usr/bin/env node
// Writes fern/openapi-overrides.yml: the SDK and CLI name of every public operation.
//
// The name is the one that the spec declares: optechai/support writes it on each route with
// @PublicApi({ sdk: 'guardrails.discardDraft' }), or `sdk: false` for a route outside the SDK.
// A spec from before that has no names, so an operation without one falls back to
// fern/v3-api.md and EXTRA, with the 4.1 renames of scripts/fern-renames.mjs. Do not add to
// EXTRA. Method names are written in kebab case: Fern gives the SDK the camel-case form
// (discardDraft) and the CLI the kebab-case form (discard-draft).
// Fails when an operation has no name in either place.
//
// Usage: node scripts/fern-names.mjs fern/openapi.json > fern/openapi-overrides.yml

import fs from 'node:fs';
import { v3Methods } from './fern-v3-methods.mjs';
import { kebab, v41Name } from './fern-renames.mjs';

const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const HTTP = ['get', 'post', 'put', 'patch', 'delete'];

/**
 * "method path" -> request body to use in place of the spec's. The CSAT body is an
 * anyOf that encodes field rules the server checks; Fern turns an anyOf body into
 * `{ body }`, so the SDK sends the plain object.
 */
const BODY = {
  'patch /v1/conversation/{conversationId}': {
    required: true,
    content: { 'application/json': { schema: { $ref: '#/components/schemas/ConversationUpdateDTO' } } },
  },
};

/** "method path" -> [group path, method name] for operations that v3 does not have. */
const EXTRA = {
  'get /v1/articles': [['articles'], 'list'],
  'post /v1/articles': [['articles'], 'create'],
  'get /v1/articles/{articleId}': [['articles'], 'get'],
  'patch /v1/articles/{articleId}': [['articles'], 'update'],
  'delete /v1/articles/{articleId}': [['articles'], 'delete'],
  'get /v1/articles/{articleId}/versions': [['articles'], 'listVersions'],
  'post /v1/articles/{articleId}/restore': [['articles'], 'restore'],
  'get /v1/article-folders': [['articleFolders'], 'list'],
  'post /v1/article-folders': [['articleFolders'], 'create'],
  'get /v1/article-folders/{folderId}': [['articleFolders'], 'get'],
  'patch /v1/article-folders/{folderId}': [['articleFolders'], 'update'],
  'delete /v1/article-folders/{folderId}': [['articleFolders'], 'delete'],
  'get /v1/conversation': [['conversation'], 'list'],
  'get /v1/conversation/remote/{remoteConversationId}': [['conversation', 'remote'], 'get'],
  'post /v1/conversation/sms/outbound': [['conversation', 'sms'], 'outbound'],
  'post /v1/conversation/email/outbound': [['conversation', 'email'], 'outbound'],
  'post /v1/conversation/campaign/touch': [['conversation', 'campaign'], 'touch'],
  'post /v1/conversation/voice/attachments': [['conversation', 'voice', 'attachments'], 'create'],
  'post /v1/conversation/voice/create': [['conversation', 'voice'], 'create'],
  'post /v1/conversation/whatsapp/outbound': [['conversation', 'whatsapp'], 'outbound'],
  'get /v1/conversation/{conversationId}': [['conversation'], 'get'],
  'get /v1/conversation/{conversationId}/events': [['conversation'], 'streamEvents'],
  'get /v1/conversation/{conversationId}/variables': [['conversation', 'variables'], 'get'],
  'patch /v1/conversation/{conversationId}/variables': [['conversation', 'variables'], 'update'],
  'get /v1/conversation/{conversationId}/team-chat/messages': [['conversation', 'teamChat'], 'list'],
  'post /v1/conversation/{conversationId}/team-chat/messages': [['conversation', 'teamChat'], 'create'],
  'patch /v1/conversation/{conversationId}/team-chat/messages/{messageId}': [
    ['conversation', 'teamChat'],
    'update',
  ],
  'delete /v1/conversation/{conversationId}/team-chat/messages/{messageId}': [
    ['conversation', 'teamChat'],
    'delete',
  ],
  'get /v1/conversation/{conversationId}/team-chat/events': [['conversation', 'teamChat'], 'streamEvents'],
  'put /v1/customer': [['customer'], 'updateByQuery'],
  'post /v1/customer/{id}/merge': [['customer'], 'merge'],
  'post /v1/customer-goals/enroll': [['customerGoals'], 'enroll'],
  'post /v1/customer-goals/enrollments/{enrollmentId}/parties': [
    ['customerGoals', 'enrollments', 'parties'],
    'create',
  ],
  'delete /v1/customer-goals/enrollments/{enrollmentId}/parties/{partyId}': [
    ['customerGoals', 'enrollments', 'parties'],
    'delete',
  ],
  'get /v1/customer-segments': [['customerSegments'], 'list'],
  'post /v1/customer-segments': [['customerSegments'], 'create'],
  'get /v1/customer-segments/{customerSegmentId}': [['customerSegments'], 'get'],
  'patch /v1/customer-segments/{customerSegmentId}': [['customerSegments'], 'update'],
  'delete /v1/customer-segments/{customerSegmentId}': [['customerSegments'], 'delete'],
  'get /v1/customer-segments/{customerSegmentId}/members': [['customerSegments', 'members'], 'list'],
  'post /v1/customer-segments/{customerSegmentId}/members': [['customerSegments', 'members'], 'create'],
  'delete /v1/customer-segments/{customerSegmentId}/members/{customerId}': [
    ['customerSegments', 'members'],
    'delete',
  ],
  'post /v1/customer/erasure': [['customer', 'erasure'], 'create'],
  'get /v1/customer/erasure/{requestId}': [['customer', 'erasure'], 'get'],
  'get /v1/customer/profile-fields': [['customer', 'profileFields'], 'list'],
  'post /v1/customer/profile-fields': [['customer', 'profileFields'], 'create'],
  'post /v1/customer/profile-fields/delete': [['customer', 'profileFields'], 'delete'],
  'post /v1/customer/profile-fields/update': [['customer', 'profileFields'], 'update'],
  'get /v1/customer/profile/{id}': [['customer', 'profile'], 'get'],
  'patch /v1/customer/profile/{id}': [['customer', 'profile'], 'update'],
  'get /v1/customer/profile/{id}/history': [['customer', 'profile'], 'listHistory'],
  'get /v1/customer/{id}': [['customer'], 'getById'],
  'get /v1/customer/{id}/conversation-starters': [['customer', 'conversationStarters'], 'list'],
  'post /v1/guardrails/{guardrailId}/test-runs': [['guardrails', 'testRuns'], 'create'],
  'get /v1/guardrails/{guardrailId}/test-runs/{runId}': [['guardrails', 'testRuns'], 'get'],
  'get /v1/help-center': [['helpCenter'], 'get'],
  'patch /v1/help-center': [['helpCenter'], 'update'],
  'post /v1/help-center/publish': [['helpCenter'], 'publish'],
  'post /v1/help-center/unpublish': [['helpCenter'], 'unpublish'],
  'post /v1/knowledge/articles/import': [['knowledge', 'articles'], 'import'],
  'get /v1/qa-checks': [['qaChecks'], 'list'],
  'post /v1/qa-checks': [['qaChecks'], 'create'],
  'get /v1/qa-checks/{qaCheckId}': [['qaChecks'], 'get'],
  'patch /v1/qa-checks/{qaCheckId}': [['qaChecks'], 'update'],
  'delete /v1/qa-checks/{qaCheckId}': [['qaChecks'], 'delete'],
  'post /v1/qa-checks/{qaCheckId}/publish': [['qaChecks'], 'publish'],
  'post /v1/qa-checks/{qaCheckId}/discard-draft': [['qaChecks'], 'discardDraft'],
  'get /v1/qa-checks/{qaCheckId}/versions': [['qaChecks'], 'listVersions'],
  'post /v1/qa-checks/{qaCheckId}/test-runs': [['qaChecks', 'testRuns'], 'create'],
  'get /v1/qa-checks/{qaCheckId}/test-runs/{runId}': [['qaChecks', 'testRuns'], 'get'],
  'get /v1/tables': [['tables'], 'list'],
  'post /v1/tables': [['tables'], 'create'],
  'get /v1/tables/{tableId}': [['tables'], 'get'],
  'put /v1/tables/{tableId}': [['tables'], 'update'],
  'get /v1/tables/{tableId}/rows': [['tables', 'rows'], 'list'],
  'post /v1/tables/{tableId}/rows': [['tables', 'rows'], 'create'],
  'get /v1/tables/{tableId}/rows/{rowId}': [['tables', 'rows'], 'get'],
  'patch /v1/tables/{tableId}/rows/{rowId}': [['tables', 'rows'], 'update'],
  'delete /v1/tables/{tableId}/rows/{rowId}': [['tables', 'rows'], 'delete'],
  'post /v1/tables/{tableId}/rows/batch': [['tables', 'rows'], 'createBatch'],
  'get /v1/test-customers': [['testCustomers'], 'list'],
  'post /v1/test-customers': [['testCustomers'], 'create'],
  'get /v1/test-customers/{testCustomerId}': [['testCustomers'], 'get'],
  'patch /v1/test-customers/{testCustomerId}': [['testCustomers'], 'update'],
  'delete /v1/test-customers/{testCustomerId}': [['testCustomers'], 'delete'],
  'post /v1/tickets/export': [['tickets'], 'export'],
  'post /v1/tools/{toolId}/test-runs': [['tools', 'testRuns'], 'create'],
  'get /v1/tools/{toolId}/test-runs/{runId}': [['tools', 'testRuns'], 'get'],
  'get /v1/insights/metrics': [['insights'], 'metrics'],
  // The CLI offers this as `lorikeet whoami` too (fern/cli/whoami.rs).
  'get /v1/whoami': [['account'], 'whoami'],
};

/**
 * Path prefixes that are not in the subscriber SDK: the consumer calling API (its own
 * spec at /v1/consumer/openapi.json), and sign-up and showcase routes that run before
 * a workspace has credentials.
 */
const OUTSIDE_SDK = ['/v1/consumer/', '/v1/agent-signup', '/v1/showcases'];

const names = new Map(Object.entries(EXTRA));
for (const m of v3Methods()) names.set(`${m.http} ${m.path}`, [m.group, m.method]);

/** [group path, method name] of an operation: as the spec declares it, or from the lists above. */
function sdkName(key, op) {
  const group = op['x-fern-sdk-group-name'];
  const method = op['x-fern-sdk-method-name'];
  if (group && method) return [group, method];
  const listed = names.get(key);
  return listed && v41Name(...listed);
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** `Last-Event-ID` -> `lastEventId`, the name Fern gives the property. */
const camel = (s) =>
  s
    .split('-')
    .map((w, i) => (i ? cap(w.toLowerCase()) : w[0].toLowerCase() + w.slice(1)))
    .join('');

// Fern wraps a request body in `{ body }` when its schema is also used elsewhere.
// v3 takes the fields directly, so inline such an object schema into the operation.
// Fern puts query parameters and body fields in one request object by wire name, and it
// ignores x-fern-parameter-name and x-fern-property-name there. So a body field with the
// name of a query parameter is left out of the SDK: the query parameter keeps the name.
const specText = JSON.stringify(spec);
const refCount = (ref) => specText.split(`"${ref}"`).length - 1;
function inlinedBody(op) {
  const json = op.requestBody?.content?.['application/json'];
  const ref = json?.schema?.$ref;
  const schema = ref ? spec.components.schemas[ref.split('/').pop()] : json?.schema;
  if (schema?.type !== 'object') return null;
  const query = new Set((op.parameters ?? []).filter((x) => x.in === 'query').map((x) => x.name));
  const kept = Object.entries(schema.properties ?? {}).filter(([name]) => !query.has(name));
  const clash = kept.length < Object.keys(schema.properties ?? {}).length;
  if (!clash && (!ref || refCount(ref) < 2)) return null;
  const properties = Object.fromEntries(kept);
  const required = schema.required?.filter((name) => name in properties);
  return {
    ...op.requestBody,
    content: { 'application/json': { ...json, schema: { $ref: null, ...schema, properties, required } } },
  };
}

/**
 * Fern gives each header the camel-case name of its wire name. A header with the name
 * of a query or path parameter (Last-Event-ID and lastEventId) gets the suffix `Header`.
 * Returns the operation's parameters with the new names, or null when none collide.
 */
function renamedParameters(op) {
  const params = op.parameters ?? [];
  const taken = new Set(params.filter((x) => x.in !== 'header').map((x) => x.name));
  let changed = false;
  const renamed = params.map((x) => {
    const name = camel(x.name);
    if (x.in !== 'header' || !taken.has(name)) return x;
    changed = true;
    return { ...x, 'x-fern-parameter-name': `${name}Header` };
  });
  return changed ? renamed : null;
}

/** Follows $refs to the schema they name. */
const resolve = (schema) => {
  let s = schema;
  while (s?.$ref) s = spec.components.schemas[s.$ref.split('/').pop()];
  return s;
};

/**
 * The x-fern-pagination of a list route, so the SDK method returns a page that a
 * `for await` loop reads to the end. A cursor route takes `cursor` and returns
 * `nextCursor`; an offset route takes `offset` and `limit`. The results are the one
 * array property of the response. Returns null for any other route.
 */
function pagination(op) {
  const query = new Set((op.parameters ?? []).filter((x) => x.in === 'query').map((x) => x.name));
  const json = op.responses?.['200']?.content?.['application/json'];
  const properties = resolve(json?.schema)?.properties ?? {};
  const arrays = Object.keys(properties).filter((name) => resolve(properties[name])?.type === 'array');
  if (arrays.length !== 1) return null;
  const results = `$response.${arrays[0]}`;
  if (query.has('cursor') && resolve(properties.nextCursor)?.type === 'string') {
    return { cursor: '$request.cursor', next_cursor: '$response.nextCursor', results };
  }
  if (query.has('offset') && query.has('limit')) {
    return { offset: '$request.offset', step: '$request.limit', results };
  }
  return null;
}

const out = ['# Generated by scripts/fern-names.mjs. Do not edit.', 'paths:'];
const missing = [];
for (const [p, item] of Object.entries(spec.paths).sort(([a], [b]) => a.localeCompare(b))) {
  const ops = HTTP.filter((k) => item[k]);
  if (!ops.length) continue;
  out.push(`  ${JSON.stringify(p)}:`);
  for (const k of ops) {
    // Routes that need other credentials (security events) are not in the SDK either.
    const security = item[k].security;
    if (
      item[k]['x-fern-ignore'] ||
      OUTSIDE_SDK.some((prefix) => p.startsWith(prefix)) ||
      (security && !security.some((s) => 'lorikeetClientId' in s))
    ) {
      out.push(`    ${k}:`, '      x-fern-ignore: true');
      continue;
    }
    const name = sdkName(`${k} ${p}`, item[k]);
    if (!name) {
      missing.push(`${k} ${p}`);
      continue;
    }
    out.push(`    ${k}:`);
    out.push(`      x-fern-sdk-group-name: [${name[0].join(', ')}]`);
    out.push(`      x-fern-sdk-method-name: ${kebab(name[1])}`);
    const body = BODY[`${k} ${p}`] ?? inlinedBody(item[k]);
    if (body) out.push(`      requestBody: ${JSON.stringify(body)}`);
    if (item[k].responses?.['200']?.content?.['text/event-stream']) {
      // The API closes event streams at any time (a proxy rollover) and sends no end marker.
      // Fern reconnects only on a stream that has a terminator, so give it one that the API
      // never sends: like EventSource, the SDK reconnects with Last-Event-ID until the
      // caller stops reading or aborts.
      out.push(
        '      x-fern-streaming:',
        '        format: sse',
        '        resumable: true',
        '        terminator: "[LORIKEET_STREAM_END]"',
      );
    }
    const page = pagination(item[k]);
    if (page) {
      out.push('      x-fern-pagination:');
      for (const [key, value] of Object.entries(page)) out.push(`        ${key}: ${value}`);
    }
    const params = renamedParameters(item[k]);
    if (params) out.push(`      parameters: ${JSON.stringify(params)}`);
  }
}
if (missing.length) {
  console.error(
    `No SDK name for: ${missing.join(
      ', ',
    )}. Name them on the route in optechai/support, with @PublicApi({ sdk: 'group.method' }).`,
  );
  process.exit(1);
}
console.log(out.join('\n'));
