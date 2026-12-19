#!/usr/bin/env node
// Runs the native lorikeet binary from the package for this platform.
'use strict';
if (process.argv[2] === 'inbox') {
  import('./inbox.mjs')
    .then(async ({ Inbox, inboxActions }) => {
      const [action, json, ...extra] = process.argv.slice(3);
      const usage =
        'lorikeet inbox <' + Object.keys(inboxActions).join('|') + '> [JSON object or - for stdin]';
      if (!action || action === '--help') return console.log(usage);
      if (extra.length || !Object.hasOwn(inboxActions, action)) throw new Error(usage);
      let input;
      try {
        input = JSON.parse(json === '-' ? require('node:fs').readFileSync(0, 'utf8') : json ?? '{}');
      } catch {
        throw new Error(usage);
      }
      if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error(usage);
      const client = new Inbox({
        baseURL: process.env.LORIKEET_BASE_URL,
        accessToken: process.env.LORIKEET_MCP_ACCESS_TOKEN,
        clientID: process.env.LORIKEET_CLIENT_ID,
        clientSecret: process.env.LORIKEET_CLIENT_SECRET,
      });
      console.log(JSON.stringify(await client.call(action, input), null, 2));
    })
    .catch((error) => {
      console.error(error.message);
      process.exitCode = 1;
    });
  return;
}
const { spawnSync } = require('node:child_process');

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
