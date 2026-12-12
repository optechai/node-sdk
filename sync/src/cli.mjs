#!/usr/bin/env node
// lorikeet-sync pull | push [--dry-run] [--force] [--dir lorikeet] [--note text] [--summary file]
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import Lorikeet from '@lorikeetai/node-sdk';
import { loadRemote, plan, push, pull, summary, errText, guardAppEdits } from './sync.mjs';

const HELP = `Usage: lorikeet-sync <pull|push> [options]

  pull              Write the workspace's concierges, skills, API tools, guardrails and
                    message checks to the project folder as Markdown.
  push              Save changed files to Lorikeet as drafts and publish them.
  push --dry-run    Check the files and show what push would change. Writes nothing.

Options:
  --dir <path>      Project folder (default: lorikeet)
  --note <text>     Version note for each publish (default: the commit, from GITHUB_SHA)
  --since <ref>     The commit last deployed. Stops an update that would overwrite
                    an edit published in the app since then
  --force           Update objects with an open draft or an edit made in the app
  --summary <file>  Also write a Markdown summary to this file

Credentials: LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET (a Full access key),
and LORIKEET_BASE_URL for the AU or EU region.`;

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    dir: { type: 'string', default: 'lorikeet' },
    note: { type: 'string' },
    force: { type: 'boolean', default: false },
    'dry-run': { type: 'boolean', default: false },
    since: { type: 'string' },
    summary: { type: 'string' },
    help: { type: 'boolean', short: 'h', default: false },
  },
});
const command = positionals[0];
if (values.help || !['pull', 'push'].includes(command)) {
  console.log(HELP);
  process.exit(values.help ? 0 : 1);
}

try {
  const client = new Lorikeet();
  const remote = await loadRemote(client);
  if (command === 'pull') {
    const changes = await pull({
      client,
      dir: values.dir,
      remote,
      log: (c) => console.log(`${c.action} ${c.file}`),
    });
    if (!changes.length) console.log('Nothing changed in Lorikeet.');
    process.exit(0);
  }
  const dryRun = values['dry-run'];
  const sha = process.env.GITHUB_SHA?.slice(0, 7);
  const note = values.note ?? (sha ? `Release ${sha}` : 'Pushed from the repository');
  let steps = await plan({ dir: values.dir, remote, force: values.force });
  if (values.since && !values.force) {
    const base = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-base-'));
    try {
      const tar = execFileSync('git', ['archive', '--format=tar', values.since], { maxBuffer: 1 << 30 });
      execFileSync('tar', ['-x', '-C', base], { input: tar });
      guardAppEdits(steps, await plan({ dir: path.join(base, values.dir), remote, root: base }));
    } catch {
      console.warn(
        `Could not read ${values.since}, so edits made in the app are not checked. Fetch more history (fetch-depth: 0).`,
      );
    }
  }
  steps = await push({ client, dir: values.dir, steps, remote, note, dryRun });
  const md = summary(steps, { dryRun });
  console.log(md);
  if (values.summary) await fs.writeFile(values.summary, md);
  if (!dryRun && steps.some((s) => s.action === 'error') && !steps.some((s) => s.done)) {
    console.error('Nothing was pushed, because of the errors above.');
  }
  process.exit(steps.some((s) => s.action === 'error' || s.action === 'blocked') ? 1 : 0);
} catch (e) {
  console.error(`lorikeet-sync: ${errText(e)}`);
  process.exit(1);
}
