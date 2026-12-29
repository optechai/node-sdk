// The file format: Markdown (or MDX) with optional YAML front matter.
// The folder says what an object is, the file name is its name, the body is its text.
// The concierge is lorikeet/CONCIERGE.md, which names the concierge in its front matter.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

/** Folder of each kind, relative to the project folder. Concierges are the files at the top. */
export const FOLDERS = {
  concierge: '.',
  skill: 'skills',
  tool: 'tools',
  guardrail: 'guardrails',
  messageCheck: 'message-checks',
};

const EXT = /\.mdx?$/;
/** The concierge's file. A project with more concierges adds other .md files at the top. */
export const CONCIERGE_FILE = 'CONCIERGE.md';
export const isConciergeFile = (file) => /^concierge\.mdx?$/i.test(path.basename(file));
const SKIP = (file) =>
  file.startsWith('_') || file.startsWith('.') || /^readme\.mdx?$/i.test(file) || /\.test\.mdx?$/.test(file);

/** Splits `---` front matter from the body. A file without front matter is all body. */
export function parse(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(text);
  if (!m) return { data: {}, body: text.trim() };
  const data = YAML.parse(m[1]) ?? {};
  if (typeof data !== 'object' || Array.isArray(data))
    throw new Error('front matter must be a set of key: value lines');
  return { data, body: text.slice(m[0].length).trim() };
}

/** Writes front matter only when there is something in it. Keys keep their order. */
export function stringify(data, body) {
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined && v !== null));
  const head =
    Object.keys(clean).length ? `---\n${YAML.stringify(clean, { lineWidth: 0 }).trimEnd()}\n---\n` : '';
  return `${head}${(body ?? '').trim()}\n`;
}

/** A file name for an object name: lower case, spaces and punctuation to hyphens. */
export function slug(name) {
  return (
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'untitled'
  );
}

/** Reads every object in the project folder. Returns { objects, errors }. */
export async function readProject(dir) {
  const objects = [];
  const errors = [];
  for (const [kind, folder] of Object.entries(FOLDERS)) {
    const abs = path.join(dir, folder);
    let files;
    try {
      files = await fs.readdir(abs, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const f of files) {
      if (!f.isFile() || !EXT.test(f.name) || SKIP(f.name)) continue;
      const file = path.join(folder, f.name);
      try {
        const { data, body } = parse(await fs.readFile(path.join(dir, file), 'utf8'));
        const stem = f.name.replace(EXT, '');
        if (kind === 'concierge' && isConciergeFile(f.name) && !data.name)
          throw new Error(`add name: <concierge name> to the front matter of ${f.name}`);
        objects.push({ kind, file, stem, name: String(data.name ?? stem), data, body });
      } catch (e) {
        errors.push({ file, message: e.message });
      }
    }
  }
  const seen = new Map();
  for (const o of objects) {
    const key = `${o.kind}:${o.name.toLowerCase()}`;
    if (seen.has(key)) errors.push({ file: o.file, message: `same name as ${seen.get(key)}` });
    else seen.set(key, o.file);
  }
  return { objects, errors };
}

/** Skills a text loads: /skill-name and /(Skill name). Words after a letter, colon or slash are not mentions (URLs, and/or). */
export function skillMentions(text) {
  const out = [];
  const re = /(?<![\w:/.])\/(?:\(([^)\n]+)\)|([A-Za-z][\w-]*))/g;
  for (const m of text.matchAll(re)) out.push({ name: (m[1] ?? m[2]).trim(), bracketed: m[1] !== undefined });
  return out;
}

/** Tools, outcomes and variables a text mentions: @name and @(Name). */
export function atMentions(text) {
  const out = [];
  const re = /(?<![\w.])@(?:\(([^)\n]+)\)|([A-Za-z_][\w-]*))/g;
  for (const m of text.matchAll(re)) out.push((m[1] ?? m[2]).trim());
  return out;
}
