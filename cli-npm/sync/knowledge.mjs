// Knowledge articles in the project folder: lorikeet/knowledge/<folder>/<article>.md.
// The folders under knowledge/ are the article's folders in Lorikeet, the front matter
// holds the title and settings, and the body is the content. Identity is the title.
// Only articles written in Lorikeet (MANUAL) or made from a ticket (TICKET) sync: a scraped
// or integration article belongs to its source.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { parse, stringify, slug } from './format.mjs';

export const KNOWLEDGE_FOLDER = 'knowledge';
const SYNCED_TYPES = new Set(['MANUAL', 'TICKET']);
const EXT = /\.mdx?$/;
const SKIP = (file) =>
  file.startsWith('_') || file.startsWith('.') || /^readme\.mdx?$/i.test(file) || /\.test\.mdx?$/.test(file);
const key = (s) => String(s).toLowerCase();
const text = (s) =>
  String(s ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
const list = (v) => (v == null ? [] : (Array.isArray(v) ? v : [v]).map(String));

/** Front matter keys that pull writes. Pull keeps any other key. */
export const ARTICLE_KEYS = ['title', 'classification', 'labels', 'ticket-tags', 'other-titles', 'hidden'];

/** Whether the project syncs knowledge: it does when it has a knowledge/ folder. */
export async function knowledgeEnabled(dir) {
  return fs
    .stat(path.join(dir, KNOWLEDGE_FOLDER))
    .then((s) => s.isDirectory())
    .catch(() => false);
}

/** Reads every article file under knowledge/. Returns { objects, errors }. */
export async function readKnowledge(dir) {
  const objects = [];
  const errors = [];
  const walk = async (rel) => {
    let entries;
    try {
      entries = await fs.readdir(path.join(dir, rel), { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const file = path.join(rel, e.name);
      // Any folder name from Lorikeet can be a directory, but a dot directory is never read.
      if (e.isDirectory() && !e.name.startsWith('.')) await walk(file);
      if (!e.isFile() || !EXT.test(e.name) || SKIP(e.name)) continue;
      try {
        const { data, body } = parse(await fs.readFile(path.join(dir, file), 'utf8'));
        const stem = e.name.replace(EXT, '');
        if (!body) throw new Error('the article has no content');
        const folderPath = path.relative(KNOWLEDGE_FOLDER, rel).split(path.sep).filter(Boolean);
        objects.push({
          kind: 'article',
          file,
          stem,
          name: String(data.title ?? stem),
          data,
          body,
          folderPath,
        });
      } catch (err) {
        errors.push({ file, message: err.message });
      }
    }
  };
  await walk(KNOWLEDGE_FOLDER);
  const seen = new Map();
  for (const o of objects) {
    const k = key(o.name);
    if (seen.has(k)) errors.push({ file: o.file, message: `same title as ${seen.get(k)}` });
    else seen.set(k, o.file);
  }
  return { objects, errors };
}

/** Runs fn over items, at most `limit` at a time. */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/** Reads the articles that sync manages, every folder, and the titles of the other articles. */
export async function loadKnowledge(client) {
  if (!client.knowledge?.articles) {
    throw new Error(
      'this version of @lorikeetai/node-sdk has no knowledge API; update @lorikeetai/cli, or remove the knowledge/ folder',
    );
  }
  const summaries = [];
  for await (const a of await client.knowledge.articles.list({ limit: 100 })) summaries.push(a);
  const articles = await mapLimit(
    summaries.filter((a) => SYNCED_TYPES.has(a.contentType)),
    8,
    (a) => client.knowledge.articles.get(a.id),
  );
  const { folders } = await client.knowledge.folders.list();
  return {
    articles,
    folders,
    otherTitles: new Set(summaries.filter((a) => !SYNCED_TYPES.has(a.contentType)).map((a) => key(a.title))),
  };
}

const folderKey = (names) => names.map(key).join('/');

/** The article as push sends it, from a file. */
export function articleWant(o) {
  const d = o.data;
  const classification = String(d.classification ?? 'public').toUpperCase();
  if (!['PUBLIC', 'INTERNAL'].includes(classification))
    throw new Error('classification: is public or internal');
  return {
    content: text(o.body),
    otherTitles: list(d['other-titles']),
    classification,
    contentLabels: list(d.labels),
    ticketAutoTags: list(d['ticket-tags']),
    hidden: d.hidden === true,
    folder: o.folderPath,
  };
}

/** The same fields from an article in Lorikeet. */
export function articleHave(a) {
  return {
    content: text(a.content),
    otherTitles: a.otherTitles ?? [],
    classification: a.classification,
    contentLabels: a.contentLabels ?? [],
    ticketAutoTags: a.ticketAutoTags ?? [],
    hidden: a.hidden,
    folder: a.folderPath ?? [],
  };
}

/** Compares want and have; folder names compare without case, as Lorikeet does. */
export function articleChanges(have, want, same) {
  return Object.keys(want).filter((k) =>
    k === 'folder' ? folderKey(have[k]) !== folderKey(want[k]) : !same(have[k], want[k]),
  );
}

/** Refuses a file whose folder is one that a knowledge source owns. */
export function checkFolder(folderPath, folders) {
  const synced = folders.find((f) => f.synced && folderKey(f.path) === folderKey(folderPath));
  if (synced)
    throw new Error(
      `the folder ${folderPath.join('/')} follows its knowledge source, so articles cannot be filed in it`,
    );
}

/** Creates the folders on a path that are missing, top down, and returns the last one's ID. */
export function folderResolver(client, folders) {
  const ids = new Map(folders.map((f) => [folderKey(f.path), f.id]));
  const ensure = async (names) => {
    if (!names.length) return null;
    const k = folderKey(names);
    if (ids.has(k)) return ids.get(k);
    const parentId = await ensure(names.slice(0, -1));
    const created = await client.knowledge.folders.create({
      name: names.at(-1),
      ...(parentId && { parentId }),
    });
    ids.set(k, created.id);
    return created.id;
  };
  return ensure;
}

/** The request body of a create or an update, with only the changed fields on an update. */
export async function articleBody({ step, ensureFolder, note }) {
  const want = step.want;
  const changed = step.remote ? step.changed : Object.keys(want);
  const body = {};
  if (!step.remote || step.renamedFrom) body.title = step.name;
  for (const k of changed) {
    if (k === 'folder') body.folderId = await ensureFolder(want.folder);
    else body[k] = want[k];
  }
  if (!step.remote && body.folderId === null) delete body.folderId;
  if (step.remote?.liveVersion != null) body.baseVersion = step.remote.liveVersion;
  return { ...body, note: note.slice(0, 1000) };
}

// A file name that the reader skips (README, _notes, x.test) gets a prefix, so the pulled file syncs.
const readableStem = (stem) => (SKIP(`${stem}.md`) ? `article-${stem}` : stem);

/** Writes the articles that sync manages under knowledge/. Moves a file whose folder changed in the app. */
export async function pullKnowledge({ dir, knowledge, changes, log }) {
  const { objects } = await readKnowledge(dir);
  const existing = new Map(objects.map((o) => [key(o.name), o]));
  const written = new Set();
  // Paths that belong to an article, by lower case, so two titles with the same slug
  // never share a file and a file that only the repo has is never overwritten.
  const owner = new Map(objects.map((o) => [key(o.file), key(o.name)]));
  const claim = (folder, stem, title) => {
    for (let n = 1; ; n++) {
      const file = path.join(KNOWLEDGE_FOLDER, ...folder, `${stem}${n > 1 ? `-${n}` : ''}.md`);
      const held = owner.get(key(file));
      if (!held || held === key(title)) {
        owner.set(key(file), key(title));
        return file;
      }
    }
  };
  for (const a of knowledge.articles) {
    const prev = existing.get(key(a.title));
    if ((a.folderPath ?? []).some((n) => n.startsWith('.'))) {
      changes.push({
        file: path.join(KNOWLEDGE_FOLDER, ...(a.folderPath ?? [])),
        action: 'skipped',
        detail: `"${a.title}": a folder name that starts with a dot cannot be a directory that sync reads`,
      });
      log(changes.at(-1));
      continue;
    }
    const folder = (a.folderPath ?? []).map((n) => n.replace(/[\\/]/g, '-'));
    const inFolder = prev && folderKey(prev.folderPath) === folderKey(a.folderPath ?? []);
    const file = inFolder ? prev.file : claim(folder, prev?.stem ?? readableStem(slug(a.title)), a.title);
    const kept = Object.fromEntries(
      Object.entries(prev?.data ?? {}).filter(([k]) => !ARTICLE_KEYS.includes(k)),
    );
    const data = {
      title: a.title,
      ...kept,
      classification: a.classification === 'INTERNAL' ? 'internal' : undefined,
      labels: a.contentLabels?.length ? a.contentLabels : undefined,
      'ticket-tags': a.ticketAutoTags?.length ? a.ticketAutoTags : undefined,
      'other-titles': a.otherTitles?.length ? a.otherTitles : undefined,
      hidden: a.hidden || undefined,
    };
    const content = stringify(data, a.content);
    const abs = path.join(dir, file);
    const before = await fs.readFile(abs, 'utf8').catch(() => null);
    if (before !== content) {
      await fs.mkdir(path.dirname(abs), { recursive: true });
      await fs.writeFile(abs, content);
      changes.push({ file, action: before === null ? 'added' : 'updated' });
      log(changes.at(-1));
    }
    if (prev && !inFolder) {
      await fs.rm(path.join(dir, prev.file));
      changes.push({ file: prev.file, action: 'moved', detail: `to ${file}, as in Lorikeet` });
      log(changes.at(-1));
    }
    written.add(file);
    if (prev) written.add(prev.file);
  }
  for (const o of objects) {
    if (written.has(o.file)) continue;
    changes.push({ file: o.file, action: 'only in the repo', detail: 'not in Lorikeet; push creates it' });
    log(changes.at(-1));
  }
  if (knowledge.otherTitles.size) {
    changes.push({
      file: `${KNOWLEDGE_FOLDER}/`,
      action: 'skipped',
      detail: `${knowledge.otherTitles.size} scraped or integration articles stay with their source`,
    });
    log(changes.at(-1));
  }
}
