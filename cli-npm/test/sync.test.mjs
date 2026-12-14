import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeClient } from './fake-client.mjs';
import { loadRemote, plan, push, pull, pullSummary, summary, guardAppEdits } from '../sync/sync.mjs';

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
  // An app draft skips the object; it is not an error, so the check stays green.
  assert.match(summary(steps2, { dryRun: true }), /1 object skipped/);
  assert.doesNotMatch(summary(steps2, { dryRun: true }), /problem/);
});

test('errors stop the push before anything is written', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await fs.writeFile(path.join(dir, 'skills/no-description.md'), 'Text only.\n');
  await fs.writeFile(
    path.join(dir, 'CONCIERGE.md'),
    '---\nname: support\ndescription: x\n---\nLoad /(Missing skill).\n',
  );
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
    'CONCIERGE.md',
    'guardrails/no-medical-advice.md',
    'message-checks/legal-threat.md',
    'skills/refund-policy.md',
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

  // A second pull changes nothing.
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

test('pull takes a change made in the app, including a value set back to its default', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await deploy(client, dir);
  const g = (await loadRemote(client)).guardrails.find((x) => x.messageType === 'BOT_RESPONSE');
  // In the app: steer becomes escalate, the default, so the file loses action and steer.
  await client.guardrails.update(g.id, { action: { type: 'ESCALATE' } });
  await client.guardrails.publish(g.id, {});

  await pull({ client, dir, remote: await loadRemote(client) });
  const file = await fs.readFile(path.join(dir, 'guardrails/no-medical-advice.md'), 'utf8');
  assert.doesNotMatch(file, /^action:/m);
  assert.doesNotMatch(file, /^steer:/m);
  // The next deploy keeps the app's edit.
  const steps = await plan({ dir, remote: await loadRemote(client) });
  assert.equal(by(steps)['guardrail:no-medical-advice'], 'unchanged');
});

test('pull keeps front matter keys it does not manage', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  const skillFile = path.join(dir, 'skills/refund-policy.md');
  await fs.writeFile(
    skillFile,
    (await fs.readFile(skillFile, 'utf8')).replace('---\n', '---\nowner: billing-team\n'),
  );
  await deploy(client, dir);
  await pull({ client, dir, remote: await loadRemote(client) });
  assert.match(await fs.readFile(skillFile, 'utf8'), /^owner: billing-team$/m);
});

test('pull skips an object that was never published, and deletes no file', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await deploy(client, dir);
  await pull({ client, dir, remote: await loadRemote(client) });
  // Someone starts a skill in the app and has not published it.
  await client.skills.create({ name: 'Warranty', description: 'Draft', instructions: 'Not ready.' });
  // A file in the repo that is not pushed yet.
  await fs.writeFile(path.join(dir, 'skills/shipping.md'), '---\ndescription: Shipping\n---\n\nShip it.\n');

  const changes = await pull({ client, dir, remote: await loadRemote(client) });
  assert.deepEqual(
    changes.map((c) => [c.file, c.action]),
    [
      ['skills/warranty.md', 'skipped'],
      ['skills/shipping.md', 'only in the repo'],
    ],
  );
  await assert.rejects(fs.access(path.join(dir, 'skills/warranty.md')));
  await fs.access(path.join(dir, 'skills/shipping.md'));
  const md = pullSummary(changes);
  assert.match(md, /No edits were made in the Lorikeet app/);
  assert.match(md, /`skills\/warranty.md`: skipped \(never published in Lorikeet\)/);
});

test('a concierge is not changed when its skill fails in the same push', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  client.skills.create = async () => {
    throw Object.assign(new Error('server error'), { statusCode: 500 });
  };
  const steps = await deploy(client, dir);
  const support = steps.find((s) => s.kind === 'concierge');
  assert.equal(support.action, 'error');
  assert.match(support.detail, /skill refund policy failed/);
  const remote = await loadRemote(client);
  assert.equal(remote.concierges.length, 0);
  // Guardrails still go live, with no binding to the concierge that failed.
  assert.ok(remote.guardrails.every((g) => g.conciergeIds.length === 0));
});

test('a file renamed since the last deploy renames the object', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await deploy(client, dir);
  const before = (await loadRemote(client)).guardrails.find((g) => g.messageType === 'BOT_RESPONSE');
  await fs.rename(
    path.join(dir, 'guardrails/no-medical-advice.md'),
    path.join(dir, 'guardrails/no-health-advice.md'),
  );
  const remote = await loadRemote(client);
  const renamedFrom = new Map([['guardrails/no-health-advice.md', 'no-medical-advice']]);
  const steps = await plan({ dir, remote, renamedFrom });
  const step = steps.find((s) => s.kind === 'guardrail');
  assert.equal(step.action, 'update');
  assert.match(step.detail, /renamed from "no-medical-advice"/);
  await push({ client, dir, steps, remote, note: 'x' });

  const after = (await loadRemote(client)).guardrails.filter((g) => g.messageType === 'BOT_RESPONSE');
  assert.deepEqual(
    after.map((g) => [g.id, g.name]),
    [[before.id, 'no-health-advice']],
  );
  // Without the rename, the same files would create a second guardrail.
  assert.equal(
    by(await plan({ dir, remote: await loadRemote(client) }))['guardrail:no-health-advice'],
    'unchanged',
  );
});

test('a renamed skill keeps its ID and the concierge points at the new name', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await deploy(client, dir);
  const skillId = (await loadRemote(client)).skills[0].id;
  const skillFile = path.join(dir, 'skills/refund-policy.md');
  const text = (await fs.readFile(skillFile, 'utf8')).replace('name: Refund policy', 'name: Refunds');
  await fs.rm(skillFile);
  await fs.writeFile(path.join(dir, 'skills/refunds.md'), text);
  const conciergeFile = path.join(dir, 'CONCIERGE.md');
  await fs.writeFile(
    conciergeFile,
    (await fs.readFile(conciergeFile, 'utf8')).replace('/(Refund policy)', '/(Refunds)'),
  );
  const remote = await loadRemote(client);
  const steps = await plan({
    dir,
    remote,
    renamedFrom: new Map([['skills/refunds.md', 'Refund policy']]),
  });
  await push({ client, dir, steps, remote, note: 'x' });
  assert.ok(
    steps.every((s) => s.action !== 'error'),
    summary(steps, {}),
  );
  const after = await loadRemote(client);
  assert.deepEqual(
    after.skills.map((s) => [s.id, s.name]),
    [[skillId, 'Refunds']],
  );
  assert.deepEqual(after.concierges[0].skillIds, [skillId]);
});

test('CONCIERGE.md needs a name in its front matter', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await fs.writeFile(path.join(dir, 'CONCIERGE.md'), '---\ndescription: x\n---\nGreet the customer.\n');
  const steps = await plan({ dir, remote: await loadRemote(client) });
  const error = steps.find((s) => s.file === 'CONCIERGE.md');
  assert.equal(error.action, 'error');
  assert.match(error.detail, /add name:/);
});

test('pull writes the first concierge to CONCIERGE.md and others beside it', async () => {
  const client = fakeClient({ authConfigs: auth });
  await deploy(client, await copyProject());
  const second = await client.concierges.create({
    name: 'Billing',
    description: 'Billing',
    instructions: 'Help.',
  });
  await client.concierges.publish(second.id, {});
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-pull-'));
  await pull({ client, dir, remote: await loadRemote(client) });
  assert.match(await fs.readFile(path.join(dir, 'CONCIERGE.md'), 'utf8'), /^name: support$/m);
  assert.match(await fs.readFile(path.join(dir, 'billing.md'), 'utf8'), /^name: Billing$/m);
  const steps = await plan({ dir, remote: await loadRemote(client) });
  assert.ok(
    steps.every((s) => ['unchanged', 'warning'].includes(s.action)),
    summary(steps, {}),
  );
});

test('a tool can describe its request in front matter, with no OpenAPI file', async () => {
  const client = fakeClient({ authConfigs: auth });
  const dir = await copyProject();
  await fs.writeFile(
    path.join(dir, 'tools/get_order.md'),
    [
      '---',
      'method: GET',
      'url: https://api.acme.com/v1',
      'path: /orders/{order_id}',
      'inputs:',
      '  order_id:',
      '    type: string',
      '    description: The order number the customer gives',
      '---',
      'Looks up an order by its number.',
      '',
    ].join('\n'),
  );
  const steps = await deploy(client, dir);
  assert.equal(by(steps)['tool:get_order'], 'create');
  const tool = (await loadRemote(client)).tools.find((t) => t.name === 'get_order');
  assert.equal(tool.operation, 'READ');
  assert.equal(tool.api.endpoint, '/orders/{order_id}');
  assert.equal(tool.api.authConfigId, 'auth-acme');
  assert.deepEqual(tool.inputSchema.required, ['order_id']);
  assert.equal(tool.inputSchema.properties.order_id.inputLocation, 'path');
  // pull writes the file back without the path keys that push adds.
  await pull({ client, dir, remote: await loadRemote(client) });
  assert.doesNotMatch(await fs.readFile(path.join(dir, 'tools/get_order.md'), 'utf8'), /inputLocation/);
  assert.equal(by(await plan({ dir, remote: await loadRemote(client) }))['tool:get_order'], 'unchanged');
});
