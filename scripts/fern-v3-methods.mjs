// Reads the v3 method list from fern/v3-api.md: HTTP method, path, client group, method name, positional args.
import fs from 'node:fs';
import path from 'node:path';

const API_MD = path.join(path.dirname(new URL(import.meta.url).pathname), '..', 'fern', 'v3-api.md');

export function v3Methods() {
  const md = fs.readFileSync(API_MD, 'utf8');
  const re = /<code title="(\w+) ([^"]+)">client\.([\w.]+)\.<a[^>]*>(\w+)<\/a>\(([^)]*)\)/g;
  return [...md.matchAll(re)].map((m) => ({
    http: m[1],
    path: m[2],
    group: m[3].split('.'),
    method: m[4],
    positional: m[5]
      .split(',')
      .map((a) => a.trim())
      .filter((a) => a && !a.includes('...')),
  }));
}
