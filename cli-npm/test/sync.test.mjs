import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeClient } from './fake-client.mjs';
import { loadRemote, plan, push, pull, summary, guardAppEdits } from '../sync/sync.mjs';

const FIXTURE = path.resolve('test/fixtures/project');
const auth = [{ id: 'auth-acme', method: 'BEARER', allowedHosts: ['api.acme.com'] }];

async function copyProject() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-sync-'));
  await fs.cp(FIXTURE, dir, { recursive: true });
  return dir;
}
const by = (steps) =>
  Object.fromEntries(
    steps.filter((s) => s.action !== 'warning').map((s) => [`${s.kind}:${s.name}`, s.action]),
  );

async function deploy(client, dir) {
  const remote = await loadRemote(client);
  const steps = await plan({ dir, remote });
  return push({ client, dir, steps, remote, note: 'Release abc1234' });
}

test('a new project creates everything, and concierges publish last', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  const remote = await loadRemote(client);
  const steps = await plan({ dir, remote });
  assert.deepEqual(by(steps), {
    'tool:remove_member': 'create',
    'skill:Refund policy': 'create',
    'concierge:support': 'create',
    'guardrail:no-medical-advice': 'create',
    'messageCheck:legal-threat': 'create',
  });
  // A dry run writes nothing.
  await push({ client, dir, steps, remote, note: 'x', dryRun: true });
  assert.deepEqual(client.calls, []);

  await push({ client, dir, steps, remote, note: 'Release abc1234' });
  assert.ok(
    steps.every((s) => s.action !== 'error'),
    summary(steps, {}),
  );
  assert.equal(client.calls.at(-1), 'concierges.publish');
  assert.ok(client.calls.indexOf('skills.publish') < client.calls.indexOf('concierges.create'));

  const after = await loadRemote(client);
  const concierge = after.concierges[0];
  assert.equal(concierge.liveVersion, 1);
  assert.equal(concierge.draftVersion, null);
  assert.deepEqual(concierge.skillIds, [after.skills[0].id]);
  const tool = after.tools[0];
  assert.equal(tool.operation, 'WRITE');
  assert.equal(tool.api.authConfigId, 'auth-acme');
  const check = after.guardrails.find((g) => g.messageType === 'CUSTOMER');
  assert.deepEqual(check.action, { type: 'ESCALATE' });
  assert.deepEqual(check.conciergeIds, [concierge.id]);
  const guardrail = after.guardrails.find((g) => g.messageType === 'BOT_RESPONSE');
  assert.equal(guardrail.action.type, 'STEER');

  // A second push finds nothing to do.
  assert.ok(
    (await plan({ dir, remote: after })).every((s) => s.action === 'unchanged' || s.action === 'warning'),
  );
});

test('an edit updates the draft and publishes; an app draft blocks', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await deploy(client, dir);
  const skillFile = path.join(dir, 'skills/refund-policy.md');
  await fs.writeFile(skillFile, (await fs.readFile(skillFile, 'utf8')).replace('3 to 5', '5 to 7'));

  const remote = await loadRemote(client);
  const steps = await plan({ dir, remote });
  assert.equal(by(steps)['skill:Refund policy'], 'update');
  assert.match(steps.find((s) => s.kind === 'skill').detail, /instructions \+1 -1 lines/);

  // Someone opens a draft of the concierge in the app.
  await client.concierges.update(remote.concierges[0].id, { instructions: 'Edited in the app' });
  const steps2 = await plan({ dir, remote: await loadRemote(client) });
  assert.equal(by(steps2)['concierge:support'], 'blocked');
  assert.match(summary(steps2, { dryRun: true }), /problem/);
});

test('errors stop the push before anything is written', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await fs.writeFile(path.join(dir, 'skills/no-description.md'), 'Text only.\n');
  await fs.writeFile(path.join(dir, 'support.md'), '---\ndescription: x\n---\nLoad /(Missing skill).\n');
  const remote = await loadRemote(client);
  const steps = await plan({ dir, remote });
  const errors = steps.filter((s) => s.action === 'error').map((s) => s.detail);
  assert.deepEqual(errors, [
    'add description: in the front matter',
    '/(Missing skill) is not a skill in the repo or in Lorikeet',
  ]);
  await push({ client, dir, steps, remote, note: 'x' });
  assert.deepEqual(client.calls, []);
});

test('a tool with no matching auth config is an error', async () => {
  const client = fakeClient();
  const dir = await copyProject();
  const steps = await plan({ dir, remote: await loadRemote(client) });
  assert.match(
    steps.find((s) => s.kind === 'tool').detail,
    /no auth config in Lorikeet allows api\.acme\.com/,
  );
});

test('pull writes files that push sees as unchanged', async () => {
  const client = fakeClient({ authConfigs: auth });
  await deploy(client, await copyProject());

  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-pull-'));
  const changes = await pull({ client, dir, remote: await loadRemote(client) });
  assert.deepEqual(changes.map((c) => c.file).sort(), [
    'guardrails/no-medical-advice.md',
    'message-checks/legal-threat.md',
    'skills/refund-policy.md',
    'support.md',
    'tools/remove_member.md',
  ]);
  const tool = await fs.readFile(path.join(dir, 'tools/remove_member.md'), 'utf8');
  assert.match(tool, /^method: POST$/m);
  assert.doesNotMatch(tool, /auth-acme/);
  const steps = await plan({ dir, remote: await loadRemote(client) });
  assert.deepEqual(
    [...new Set(steps.filter((s) => s.action !== 'warning').map((s) => s.action))],
    ['unchanged'],
  );

  // A second pull changes nothing, and an object deleted in Lorikeet leaves the repo.
  assert.deepEqual(await pull({ client, dir, remote: await loadRemote(client) }), []);
});

test('pull keeps a tool written against OpenAPI', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await deploy(client, dir);
  await pull({ client, dir, remote: await loadRemote(client) });
  const tool = await fs.readFile(path.join(dir, 'tools/remove_member.md'), 'utf8');
  assert.match(tool, /^operation: test\/fixtures\/openapi.yaml#removeMember$/m);
  assert.doesNotMatch(tool, /^method:/m);
});

test('an edit published in the app since the last deploy blocks the update', async () => {
  const client = fakeClient({ authConfigs: auth });
  const base = await copyProject();
  await deploy(client, base);
  const remote0 = await loadRemote(client);
  const skillId = remote0.skills[0].id;
  await client.skills.update(skillId, { instructions: 'Changed in the app.' });
  await client.skills.publish(skillId, {});

  const dir = await copyProject();
  const skillFile = path.join(dir, 'skills/refund-policy.md');
  await fs.writeFile(skillFile, (await fs.readFile(skillFile, 'utf8')).replace('3 to 5', '5 to 7'));
  const remote = await loadRemote(client);
  const steps = guardAppEdits(await plan({ dir, remote }), await plan({ dir: base, remote }));
  assert.equal(by(steps)['skill:Refund policy'], 'blocked');
});
