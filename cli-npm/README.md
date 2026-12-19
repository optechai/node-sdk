# Lorikeet CLI

The command line for the [Lorikeet](https://docs.lorikeetcx.ai) API.

```sh
npm install -g @lorikeetai/cli
export LORIKEET_CLIENT_ID=... LORIKEET_CLIENT_SECRET=...
lorikeet concierges list
lorikeet concierges get <id>
lorikeet --help
```

Commands follow `lorikeet <resource> <verb> <id> --flags`. The names match `@lorikeetai/node-sdk`.

This package installs a native binary from one of these packages: `@lorikeetai/cli-darwin-arm64`, `@lorikeetai/cli-darwin-x64`, `@lorikeetai/cli-linux-arm64`, `@lorikeetai/cli-linux-x64`, `@lorikeetai/cli-win32-x64`.

## Inbox

Run `lorikeet inbox --help` for actions or `lorikeet inbox list '{"view":"team"}'` for the team queue.
Use `LORIKEET_MCP_ACCESS_TOKEN` for personal views and teammate writes. It takes precedence over client credentials.
Pass sensitive JSON on stdin with `lorikeet inbox save - < note.json`. Check ticket history before repeating a write.
