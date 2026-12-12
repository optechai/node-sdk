// The git steps of lorikeet push --since: the files at the last deployed commit, and renames since then.
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const git = (args, cwd) => execFileSync('git', args, { cwd, maxBuffer: 1 << 30 });

/** The top folder of the git repository that holds cwd, or null outside a repository. */
export function gitTop(cwd = process.cwd()) {
  try {
    return git(['rev-parse', '--show-toplevel'], cwd).toString().trim();
  } catch {
    return null;
  }
}

/** Writes the whole repository at ref to a new temporary folder and returns its path. */
export async function checkout(ref, top) {
  const base = await fs.mkdtemp(path.join(os.tmpdir(), 'lorikeet-base-'));
  execFileSync('tar', ['-x', '-C', base], { input: git(['archive', '--format=tar', ref], top) });
  return base;
}

/**
 * Files renamed in commits since ref, inside the project folder rel (relative to the repository top).
 * Returns a Map from the new path to the old path, both relative to the project folder.
 */
export function renamesSince(ref, top, rel) {
  const out = git(['diff', '--name-status', '-M', '-z', ref, 'HEAD', '--', rel || '.'], top).toString();
  const parts = out.split('\0').filter(Boolean);
  const renames = new Map();
  for (let i = 0; i < parts.length; ) {
    const status = parts[i];
    if (status.startsWith('R')) {
      const [from, to] = [parts[i + 1], parts[i + 2]];
      renames.set(path.relative(rel, to), path.relative(rel, from));
      i += 3;
    } else i += status.startsWith('C') ? 3 : 2;
  }
  return renames;
}
