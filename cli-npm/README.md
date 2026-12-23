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

To keep your concierges, skills, tools, guardrails and message checks in your repository as Markdown, use `lorikeet pull` and `lorikeet push`. See [SYNC.md](https://github.com/optechai/node-sdk/blob/main/cli-npm/SYNC.md).

This package installs a native binary from one of these packages: `@lorikeetai/cli-darwin-arm64`, `@lorikeetai/cli-darwin-x64`, `@lorikeetai/cli-linux-arm64`, `@lorikeetai/cli-linux-x64`, `@lorikeetai/cli-win32-x64`.
