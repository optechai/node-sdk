import { test } from 'node:test';
import assert from 'node:assert/strict';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { gitTop, checkout, renamesSince } from '../sync/git.mjs';
import { readSince } from '../sync/cli.mjs';

const git = (cwd, ...args) => execFileSync('git', args, { cwd }).toString().trim();

async function repo() {
  const top = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-git-')));
  git(top, 'init', '-q', '-b', 'main');
  git(top, 'config', 'user.email', 'test@example.com');
  git(top, 'config', 'user.name', 'Test');
  await fs.mkdir(path.join(top, 'agent/guardrails'), { recursive: true });
  await fs.writeFile(path.join(top, 'agent/guardrails/old.md'), 'The reply gives medical advice.\n');
  await fs.writeFile(path.join(top, 'agent/support.md'), 'Greet the customer.\n');
  git(top, 'add', '.');
  git(top, 'commit', '-q', '-m', 'first');
  return { top, first: git(top, 'rev-parse', 'HEAD') };
}

test('renamesSince finds files renamed in commits, relative to the project folder', async () => {
  const { top, first } = await repo();
  git(top, 'mv', 'agent/guardrails/old.md', 'agent/guardrails/new.md');
  git(top, 'commit', '-q', '-m', 'rename');
  assert.deepEqual([...renamesSince(first, top, 'agent')], [['guardrails/new.md', 'guardrails/old.md']]);
  assert.equal(gitTop(path.join(top, 'agent')), top);
});

test('checkout writes the repository at a commit, and fails on an unknown commit', async () => {
  const { top, first } = await repo();
  await fs.writeFile(path.join(top, 'agent/support.md'), 'Changed.\n');
  git(top, 'commit', '-q', '-am', 'change');
  const base = await checkout(first, top);
  assert.equal(await fs.readFile(path.join(base, 'agent/support.md'), 'utf8'), 'Greet the customer.\n');
  await assert.rejects(checkout('0000000000000000000000000000000000000000', top));
});

test('gitTop is null outside a repository', async () => {
  assert.equal(gitTop(os.tmpdir()), null);
});

test('readSince stops a push when the last deployed commit cannot be read', async () => {
  const { top } = await repo();
  await assert.rejects(
    readSince({ dir: 'agent', since: 'no-such-commit', force: false }, top),
    /could not read no-such-commit.*--force/,
  );
  const forced = await readSince({ dir: 'agent', since: 'no-such-commit', force: true }, top);
  assert.equal(forced.baseDir, undefined);
});

test('readSince resolves paths from the repository top, wherever it runs', async () => {
  const { top, first } = await repo();
  git(top, 'mv', 'agent/guardrails/old.md', 'agent/guardrails/new.md');
  git(top, 'commit', '-q', '-m', 'rename');
  const r = await readSince({ dir: '.', since: first, force: false }, path.join(top, 'agent'));
  assert.equal(r.root, top);
  assert.equal(r.baseDir, path.join(r.base, 'agent'));
  assert.deepEqual([...r.renamedFrom], [['guardrails/new.md', 'old']]);
});
