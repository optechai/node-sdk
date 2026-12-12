#!/usr/bin/env node
// Runs the native lorikeet binary from the package for this platform.
// `lorikeet pull` and `lorikeet push` run in Node (sync/cli.mjs): they keep the agent in a repository folder.
'use strict';
const { spawnSync } = require('node:child_process');

if (['pull', 'push'].includes(process.argv[2])) {
  import('./sync/cli.mjs').then(
    async ({ run }) => process.exit(await run(process.argv.slice(2))),
    (e) => {
      console.error(e.message);
      process.exit(1);
    },
  );
  return;
}

const key = `${process.platform}-${process.arch}`;
const exe = process.platform === 'win32' ? 'lorikeet.exe' : 'lorikeet';
let bin;
try {
  bin = require.resolve(`@lorikeetai/cli-${key}/bin/${exe}`);
} catch {
  console.error(
    `@lorikeetai/cli has no binary for ${key}. Supported: darwin-arm64, darwin-x64, linux-arm64, linux-x64, win32-x64.\n` +
      'If your platform is in the list, install again without --no-optional or --omit=optional.',
  );
  process.exit(1);
}
const result = spawnSync(bin, process.argv.slice(2), { stdio: 'inherit' });
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
if (result.signal) process.kill(process.pid, result.signal);
process.exit(result.status ?? 1);
