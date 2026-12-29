#!/usr/bin/env node
// Writes the npm packages of the CLI: one per platform with its binary, and @lorikeetai/cli,
// which depends on them as optionalDependencies, so npm installs only the one that matches.
// Usage: node scripts/cli-npm-pack.mjs <version> <binary dir> <out dir>
// The binary dir has lorikeet-<platform>-<arch>[.exe], for example lorikeet-linux-x64.
import fs from 'node:fs';
import path from 'node:path';

export const PLATFORMS = [
  { key: 'darwin-arm64', os: 'darwin', cpu: 'arm64' },
  { key: 'darwin-x64', os: 'darwin', cpu: 'x64' },
  { key: 'linux-arm64', os: 'linux', cpu: 'arm64' },
  { key: 'linux-x64', os: 'linux', cpu: 'x64' },
  { key: 'win32-x64', os: 'win32', cpu: 'x64' },
];

const [version, binDir, outDir] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/.test(version ?? '') || !binDir || !outDir) {
  console.error('Usage: node scripts/cli-npm-pack.mjs <version> <binary dir> <out dir>');
  process.exit(1);
}
const root = path.join(path.dirname(new URL(import.meta.url).pathname), '..');
const common = {
  version,
  author: 'Lorikeet <support@lorikeetcx.ai>',
  license: 'Apache-2.0',
  homepage: 'https://docs.lorikeetcx.ai',
  repository: { type: 'git', url: 'git+https://github.com/optechai/node-sdk.git' },
  publishConfig: { access: 'public' },
};
const write = (dir, json) => {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(json, null, 2) + '\n');
};

for (const p of PLATFORMS) {
  const exe = p.os === 'win32' ? 'lorikeet.exe' : 'lorikeet';
  const src = path.join(binDir, `lorikeet-${p.key}${p.os === 'win32' ? '.exe' : ''}`);
  if (!fs.existsSync(src)) throw new Error(`Missing binary ${src}`);
  const dir = path.join(outDir, `cli-${p.key}`);
  write(dir, {
    name: `@lorikeetai/cli-${p.key}`,
    description: `The ${p.key} binary of @lorikeetai/cli.`,
    ...common,
    os: [p.os],
    cpu: [p.cpu],
    files: ['bin'],
    preferUnplugged: true,
  });
  fs.mkdirSync(path.join(dir, 'bin'), { recursive: true });
  fs.copyFileSync(src, path.join(dir, 'bin', exe));
  fs.chmodSync(path.join(dir, 'bin', exe), 0o755);
  fs.writeFileSync(
    path.join(dir, 'README.md'),
    `The ${p.key} binary of [@lorikeetai/cli](https://www.npmjs.com/package/@lorikeetai/cli). Install @lorikeetai/cli, not this package.\n`,
  );
}

const main = path.join(outDir, 'cli');
// lorikeet.js runs `lorikeet pull` and `lorikeet push` from sync/ in Node, with the
// dependencies of cli-npm/package.json, and passes every other command to the binary.
const workspace = JSON.parse(fs.readFileSync(path.join(root, 'cli-npm', 'package.json'), 'utf8'));
write(main, {
  name: '@lorikeetai/cli',
  description: 'The command line for the Lorikeet API.',
  ...common,
  bin: { lorikeet: 'lorikeet.js' },
  files: ['lorikeet.js', 'sync', 'SYNC.md'],
  engines: workspace.engines,
  dependencies: workspace.dependencies,
  optionalDependencies: Object.fromEntries(PLATFORMS.map((p) => [`@lorikeetai/cli-${p.key}`, version])),
});
fs.copyFileSync(path.join(root, 'cli-npm', 'lorikeet.js'), path.join(main, 'lorikeet.js'));
fs.chmodSync(path.join(main, 'lorikeet.js'), 0o755);
fs.cpSync(path.join(root, 'cli-npm', 'sync'), path.join(main, 'sync'), { recursive: true });
for (const f of ['README.md', 'SYNC.md']) fs.copyFileSync(path.join(root, 'cli-npm', f), path.join(main, f));
// Publish order: platform packages first, then @lorikeetai/cli.
console.log([...PLATFORMS.map((p) => `cli-${p.key}`), 'cli'].join('\n'));
