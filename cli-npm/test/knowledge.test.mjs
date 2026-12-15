import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fakeClient } from './fake-client.mjs';
import { loadRemote, plan, push, pull } from '../sync/sync.mjs';
import { knowledgeEnabled } from '../sync/knowledge.mjs';

async function project(files) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-knowledge-'));
  await fs.mkdir(path.join(dir, 'knowledge'), { recursive: true });
  for (const [file, content] of Object.entries(files)) {
    await fs.mkdir(path.dirname(path.join(dir, file)), { recursive: true });
    await fs.writeFile(path.join(dir, file), content);
  }
  return dir;
}
const articles = (steps) =>
  Object.fromEntries(steps.filter((s) => s.kind === 'article').map((s) => [s.name, s.action]));

test('push creates folders top down and the article in the deepest one', async () => {
  const client = fakeClient();
  const dir = await project({
    'knowledge/Billing/Refunds/refund-times.md':
      '---\ntitle: How long does a refund take?\nlabels: [billing]\nclassification: internal\n---\n\nRefunds take 5 days.\n',
  });
  const remote = await loadRemote(client, { knowledge: true });
  const steps = await plan({ dir, remote });
  assert.deepEqual(articles(steps), { 'How long does a refund take?': 'create' });

  await push({ client, dir, steps, remote, note: 'Release abc1234' });
  assert.deepEqual(client.calls, [
    'knowledge.folders.create',
    'knowledge.folders.create',
    'knowledge.articles.create',
  ]);
  const [article] = client.knowledgeStore.articles.values();
  assert.equal(article.content, 'Refunds take 5 days.');
  assert.equal(article.classification, 'INTERNAL');
  assert.deepEqual(article.contentLabels, ['billing']);

  const after = await loadRemote(client, { knowledge: true });
  assert.deepEqual(after.knowledge.articles[0].folderPath, ['Billing', 'Refunds']);
  assert.deepEqual(articles(await plan({ dir, remote: after })), {
    'How long does a refund take?': 'unchanged',
  });
});

test('an edit sends only the changed fields, with the live version as baseVersion', async () => {
  const client = fakeClient();
  const id = client.knowledgeStore.seedArticle({ title: 'Refunds', content: 'Old text.', liveVersion: 3 });
  const dir = await project({ 'knowledge/refunds.md': '---\ntitle: Refunds\n---\n\nNew text.\n' });
  const remote = await loadRemote(client, { knowledge: true });
  const steps = await plan({ dir, remote });
  assert.equal(steps.find((s) => s.kind === 'article').detail, 'content');

  const update = [];
  client.knowledge.articles.update = async (articleId, body) => update.push([articleId, body]);
  await push({ client, dir, steps, remote, note: 'Release abc1234' });
  assert.deepEqual(update, [[id, { content: 'New text.', baseVersion: 3, note: 'Release abc1234' }]]);
});

test('a title in the front matter that changed since the last deploy renames the article', async () => {
  const client = fakeClient();
  const id = client.knowledgeStore.seedArticle({ title: 'Refunds', content: 'Text.' });
  const dir = await project({ 'knowledge/refunds.md': '---\ntitle: Refund times\n---\n\nText.\n' });
  const remote = await loadRemote(client, { knowledge: true });
  const steps = await plan({ dir, remote, renamedFrom: new Map([['knowledge/refunds.md', 'Refunds']]) });
  assert.deepEqual(articles(steps), { 'Refund times': 'update' });

  await push({ client, dir, steps, remote, note: 'x' });
  assert.equal(client.knowledgeStore.articles.get(id).title, 'Refund times');
});

test('a file that clashes with a scraped article or files into a synced folder is an error', async () => {
  const client = fakeClient();
  client.knowledgeStore.seedArticle({ title: 'Shipping', content: 'From the site.', contentType: 'SCRAPED' });
  client.knowledgeStore.seedFolder('Help centre', null, true);
  const dir = await project({
    'knowledge/shipping.md': '---\ntitle: Shipping\n---\n\nOur text.\n',
    'knowledge/Help centre/returns.md': '---\ntitle: Returns\n---\n\nText.\n',
  });
  const steps = await plan({ dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(articles(steps), { Shipping: 'error', Returns: 'error' });

  await push({ client, dir, steps, remote: await loadRemote(client, { knowledge: true }), note: 'x' });
  assert.deepEqual(client.calls, []);
});

test('pull writes articles written in Lorikeet into their folders, and leaves synced ones out', async () => {
  const client = fakeClient();
  const billing = client.knowledgeStore.seedFolder('Billing');
  client.knowledgeStore.seedArticle({
    title: 'How do I get a refund?',
    content: 'Ask in chat.',
    folderId: billing,
    contentLabels: ['billing'],
    hidden: true,
  });
  client.knowledgeStore.seedArticle({ title: 'Shipping', content: 'From the site.', contentType: 'SCRAPED' });
  const dir = await project({});

  const changes = await pull({ client, dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(
    changes.map((c) => [c.file, c.action]),
    [
      ['knowledge/Billing/how-do-i-get-a-refund.md', 'added'],
      ['knowledge/', 'skipped'],
    ],
  );
  assert.equal(
    await fs.readFile(path.join(dir, 'knowledge/Billing/how-do-i-get-a-refund.md'), 'utf8'),
    '---\ntitle: How do I get a refund?\nlabels:\n  - billing\nhidden: true\n---\nAsk in chat.\n',
  );

  // A pull then a push changes nothing.
  const steps = await plan({ dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(articles(steps), { 'How do I get a refund?': 'unchanged' });
});

test('pull moves a file whose article moved folder in the app', async () => {
  const client = fakeClient();
  const faq = client.knowledgeStore.seedFolder('FAQ');
  client.knowledgeStore.seedArticle({ title: 'Refunds', content: 'Text.', folderId: faq });
  const dir = await project({ 'knowledge/refunds.md': '---\ntitle: Refunds\n---\n\nText.\n' });

  const changes = await pull({ client, dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(
    changes.map((c) => [c.file, c.action]),
    [
      ['knowledge/FAQ/refunds.md', 'added'],
      ['knowledge/refunds.md', 'moved'],
    ],
  );
  await assert.rejects(fs.stat(path.join(dir, 'knowledge/refunds.md')));
});

test('a project with no knowledge folder reads no knowledge', async () => {
  const client = fakeClient();
  client.knowledge = undefined;
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-knowledge-'));
  assert.equal(await knowledgeEnabled(dir), false);
  const remote = await loadRemote(client, { knowledge: false });
  assert.equal(remote.knowledge, undefined);
  await assert.rejects(loadRemote(client, { knowledge: true }), /no knowledge API/);
});

test('pull gives titles with the same slug their own files, and keeps a file only the repo has', async () => {
  const client = fakeClient();
  client.knowledgeStore.seedArticle({ title: 'Refund?', content: 'One.' });
  client.knowledgeStore.seedArticle({ title: 'Refund!', content: 'Two.' });
  const dir = await project({ 'knowledge/refund-2.md': '---\ntitle: Draft refund note\n---\n\nMine.\n' });

  const changes = await pull({ client, dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(
    changes.map((c) => [c.file, c.action]),
    [
      ['knowledge/refund.md', 'added'],
      ['knowledge/refund-3.md', 'added'],
      ['knowledge/refund-2.md', 'only in the repo'],
    ],
  );
  assert.match(await fs.readFile(path.join(dir, 'knowledge/refund-2.md'), 'utf8'), /Mine\./);
  const steps = await plan({ dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(articles(steps), {
    'Refund?': 'unchanged',
    'Refund!': 'unchanged',
    'Draft refund note': 'create',
  });
});

test('pull writes a title the reader would skip to a file that it reads', async () => {
  const client = fakeClient();
  const notes = client.knowledgeStore.seedFolder('_notes');
  client.knowledgeStore.seedArticle({ title: 'README', content: 'Start here.', folderId: notes });
  const dir = await project({});

  const changes = await pull({ client, dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(
    changes.map((c) => c.file),
    ['knowledge/_notes/article-readme.md'],
  );
  const steps = await plan({ dir, remote: await loadRemote(client, { knowledge: true }) });
  assert.deepEqual(articles(steps), { README: 'unchanged' });
});
