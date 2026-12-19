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

Run `lorikeet inbox --help` for the action names. Each action accepts one JSON
object with the corresponding MCP tool arguments. The npm CLI uses the same
Inbox transport as the Node SDK.

```sh
lorikeet inbox list '{"view":"team"}'
lorikeet inbox get '{"ticket_id":"TICKET_ID"}'
lorikeet inbox settings
```

For personal views, watching, notes, replies and outcomes, set
`LORIKEET_MCP_ACCESS_TOKEN` to a signed-in user's OAuth token. It takes
precedence over client credentials. Use `save` for ticket changes and
`save-settings` for routing, shared views and reply targets. Writes take effect
immediately. After a timeout check ticket history before repeating a write.

For sensitive input, pass `-` and use standard input so customer text stays
out of command arguments. For example, `lorikeet inbox save - < note.json`.
