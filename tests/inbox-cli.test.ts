import { execFile } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

// The release packer uses Node's built-in TypeScript support.
const [major, minor] = process.versions.node.split('.').map(Number);
const packTest = major! > 22 || (major === 22 && minor! >= 13) ? it : it.skip;

packTest('packages the same Inbox client and reads a ticket without launching the binary', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'inbox-cli-'));
  const calls: object[] = [];
  const server = createServer(async (req, res) => {
    let data = '';
    for await (const chunk of req) data += chunk;
    const message = JSON.parse(data);
    calls.push({
      url: req.url,
      method: message.method,
      params: message.params,
      session: req.headers['mcp-session-id'],
    });
    if (message.method === 'initialize') {
      res.setHeader('Mcp-Session-Id', 'local-session');
      res.end(JSON.stringify({ id: 1, result: { protocolVersion: '2025-11-25' } }));
    } else if (message.id === undefined) {
      res.writeHead(202);
      res.end();
    } else res.end(JSON.stringify({ id: 2, result: { structuredContent: { id: 'example' } } }));
  });
  try {
    for (const platform of ['darwin-arm64', 'darwin-x64', 'linux-arm64', 'linux-x64', 'win32-x64.exe']) {
      writeFileSync(join(dir, 'lorikeet-' + platform), '');
    }
    await run(process.execPath, ['scripts/cli-npm-pack.mjs', '1.0.0', dir, dir]);
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Missing local test port');
    const { stdout } = await run(
      process.execPath,
      [join(dir, 'cli', 'lorikeet.js'), 'inbox', 'get', '{"ticket_id":"example"}'],
      {
        env: { LORIKEET_MCP_ACCESS_TOKEN: 'fixture', LORIKEET_BASE_URL: 'http://127.0.0.1:' + address.port },
      },
    );
    expect(JSON.parse(stdout)).toEqual({ id: 'example' });
    expect(calls[2]).toEqual({
      url: '/v1/mcp',
      method: 'tools/call',
      session: 'local-session',
      params: { name: 'get_ticket', arguments: { ticket_id: 'example' } },
    });
  } finally {
    server.close();
    rmSync(dir, { force: true, recursive: true });
  }
});
