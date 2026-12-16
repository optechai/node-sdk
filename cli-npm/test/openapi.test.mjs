import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fromOperation, allowsHost } from '../sync/openapi.mjs';

test('an operation becomes an API and inputs', async () => {
  const r = await fromOperation('test/fixtures/openapi.yaml#removeMember', process.cwd());
  assert.deepEqual(r.api, {
    type: 'REST',
    baseUrl: 'https://api.acme.com/v1',
    endpoint: '/workspaces/{workspaceId}/members/remove?notify={notify}',
    method: 'POST',
    requestBodyTemplate: { email: '{email}', options: { reason: '{options_reason}' } },
  });
  assert.deepEqual(r.inputSchema.required, ['workspaceId', 'notify', 'email']);
  assert.deepEqual(r.inputSchema.properties.workspaceId, {
    type: 'string',
    description: "The customer's workspace",
    inputLocation: 'path',
    pathParameter: 'workspaceId',
  });
  assert.deepEqual(r.inputSchema.properties.options_reason, {
    type: 'string',
    inputLocation: 'body',
    jsonPointer: '/options/reason',
  });
  assert.equal(r.inputSchema.properties.trace, undefined);
  assert.equal(r.secured, true);
  assert.equal(r.host, 'api.acme.com');
});

test('an operation with security: [] needs no auth', async () => {
  const r = await fromOperation('test/fixtures/openapi.yaml#getMember', process.cwd());
  assert.equal(r.secured, false);
  assert.equal(r.api.method, 'GET');
});

test('a missing operation is an error', async () => {
  await assert.rejects(fromOperation('test/fixtures/openapi.yaml#nope', process.cwd()), /not in/);
  await assert.rejects(fromOperation('openapi.yaml', process.cwd()), /operationId/);
});

test('allowed hosts match exactly or by wildcard', () => {
  assert.ok(allowsHost({ allowedHosts: ['*.acme.com'] }, 'api.acme.com'));
  assert.ok(!allowsHost({ allowedHosts: ['acme.com'] }, 'api.acme.com'));
});
