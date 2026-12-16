// `lorikeet pull` and `lorikeet push`: keep the agent in a repository folder.
// lorikeet.js runs these two commands here and passes every other command to the native binary.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';
import Lorikeet from '@lorikeetai/node-sdk';
import { loadRemote, plan, push, pull, summary, pullSummary, errText, guardAppEdits } from './sync.mjs';
import { readProject } from './format.mjs';
import { knowledgeEnabled, readKnowledge } from './knowledge.mjs';
import { gitTop, checkout, renamesSince } from './git.mjs';

const HELP = `Usage: lorikeet <pull|push> [options]

  pull              Write the workspace's concierges, skills, API tools, guardrails and
                    message checks to the project folder as Markdown. With a knowledge/
                    folder in the project, also the knowledge articles written in Lorikeet.
  push              Save changed files to Lorikeet as drafts and publish them.
  push --dry-run    Check the files and show what push would change. Writes nothing.

Options:
  --dir <path>      Project folder (default: lorikeet)
  --note <text>     Version note for each publish (default: the commit, from GITHUB_SHA)
  --since <ref>     The commit last deployed. Stops an update that would overwrite
                    an edit published in the app since then, and turns a file renamed
                    in a commit since then into a rename in Lorikeet
  --force           Update objects with an open draft or an edit made in the app
  --summary <file>  Also write a Markdown summary to this file

Exit code: 1 when a file or a request has an error. An object skipped because of an
edit in the app is reported, and does not fail the command.

Credentials: LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET (a Full access key),
and LORIKEET_BASE_URL for the AU or EU region. pull and push do not use lorikeet auth login yet.`;

export async function run(args) {
  const { values, positionals } = parseArgs({
    args,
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
    return values.help ? 0 : 1;
  }

  if (!process.env.LORIKEET_CLIENT_ID || !process.env.LORIKEET_CLIENT_SECRET) {
    console.error(
      `lorikeet ${command}: set LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET. pull and push do not use lorikeet auth login yet.`,
    );
    return 1;
  }
  try {
    // Read git before Lorikeet, so a missing commit fails fast and writes nothing.
    const git = command === 'push' ? await readSince(values) : null;
    const client = new Lorikeet();
    const knowledge = await knowledgeEnabled(git?.dir ?? values.dir);
    const remote = await loadRemote(client, { knowledge });
    if (command === 'pull') {
      const changes = await pull({
        client,
        dir: values.dir,
        remote,
        log: (c) => console.log(`${c.action} ${c.file}${c.detail ? ` (${c.detail})` : ''}`),
      });
      if (!changes.some((c) => ['added', 'updated', 'moved'].includes(c.action)))
        console.log('Nothing changed in Lorikeet.');
      if (values.summary) await fs.writeFile(values.summary, pullSummary(changes));
      return 0;
    }
    const dryRun = values['dry-run'];
    const sha = process.env.GITHUB_SHA?.slice(0, 7);
    const note = values.note ?? (sha ? `Release ${sha}` : 'Pushed from the repository');
    const { dir, root, base, baseDir, renamedFrom } = git;
    let steps = await plan({ dir, remote, force: values.force, root, renamedFrom });
    if (baseDir && !values.force) guardAppEdits(steps, await plan({ dir: baseDir, remote, root: base }));
    steps = await push({ client, dir, steps, remote, note, dryRun });
    const md = summary(steps, { dryRun });
    console.log(md);
    if (values.summary) await fs.writeFile(values.summary, md);
    if (!dryRun && steps.some((s) => s.action === 'error') && !steps.some((s) => s.done)) {
      console.error('Nothing was pushed, because of the errors above.');
    }
    return steps.some((s) => s.action === 'error') ? 1 : 0;
  } catch (e) {
    console.error(`lorikeet ${command}: ${errText(e)}`);
    return 1;
  }
}

/**
 * The git side of push: the repository top (paths in files are relative to it), and with
 * --since, the project at that commit and the files renamed since. A commit that cannot be
 * read stops the push, unless --force.
 */
export async function readSince({ dir: folder, since, force }, cwd = process.cwd()) {
  const top = gitTop(cwd);
  const dir = path.resolve(cwd, folder);
  const out = { dir, root: top ?? cwd, base: undefined, baseDir: undefined, renamedFrom: new Map() };
  if (!since) return out;
  if (!top) throw new Error('--since needs a git repository');
  const rel = path.relative(top, dir);
  try {
    out.base = await checkout(since, top);
    out.baseDir = path.join(out.base, rel);
    const old = new Map(
      [...(await readProject(out.baseDir)).objects, ...(await readKnowledge(out.baseDir)).objects].map(
        (o) => [o.file, o.name],
      ),
    );
    for (const [to, from] of renamesSince(since, top, rel))
      if (old.has(from)) out.renamedFrom.set(to, old.get(from));
    // An article is renamed by its title: in the front matter of the same file.
    for (const o of (await readKnowledge(out.baseDir)).objects)
      if (!out.renamedFrom.has(o.file)) out.renamedFrom.set(o.file, o.name);
  } catch (e) {
    const why = `could not read ${since} (${
      e.message.split('\n')[0]
    }). In GitHub Actions, check out with fetch-depth: 0`;
    if (!force) throw new Error(`${why}. Push with --force to skip the check of edits made in the app.`);
    console.warn(`${why}. Edits made in the app are not checked, because of --force.`);
    out.base = out.baseDir = undefined;
  }
  return out;
}
