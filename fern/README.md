# Fern: SDK v4 and the `lorikeet` CLI

Fern generates the TypeScript SDK v4 and the Rust `lorikeet` CLI from the public OpenAPI spec
(`optechai/docs`, `api-reference/openapi.json`). The generated code is not committed yet.

```
spec (docs repo) ─► scripts/fern-names.mjs ─► fern/openapi-overrides.yml
                         │                         (group + method name per operation; v3 names from api.md)
                         ▼
          fern generate --local (Docker) ─► .fern-out/ts  ─► scripts/fern-parity.mjs (v3 gate)
                                         └► .fern-out/cli ─► patch + signing.rs ─► cargo build
```

## Generate

Docker must run.

```sh
scripts/fern-generate ../docs/api-reference/openapi.json ts    # SDK v4 + parity gate
scripts/fern-generate ../docs/api-reference/openapi.json cli   # CLI; then: (cd .fern-out/cli && cargo build)
```

## Gates

| Gate                            | Check                                                | Result (8 Dec 2026)                          |
| ------------------------------- | ---------------------------------------------------- | -------------------------------------------- |
| v3 parity                       | `scripts/fern-parity.mjs`                            | 89 of 91 pass. 2 known gaps are in `ALLOWED` |
| HMAC signing, SDK               | `fern/smoke/sdk.mts` with `fern/ts/signing-fetch.ts` | PASS                                         |
| HMAC signing, CLI               | `fern/smoke/cli.sh` with `fern/cli/signing.rs`       | PASS, with `fern/cli/auth-after-body.patch`  |
| SSE `conversation.streamEvents` | both smoke tests                                     | PASS                                         |

Run the smoke tests against the mock server: `node fern/smoke/mock-server.mjs &`.

## Why the CLI has a patch

The generated CLI runtime calls the auth provider before it attaches the request body.
`x-lorikeet-signature` is an HMAC of the body, so the signer must run after the body.
`auth-after-body.patch` moves that call. `main.patch` replaces the static signature header
with the `LorikeetSignature` provider, and reads `LORIKEET_CLIENT_ID` and `LORIKEET_CLIENT_SECRET`.
Remove the patch when Fern runs auth after the body.

## Known gaps

- `conversation.update` (`PATCH /v1/conversation/{conversationId}`) is not in the public spec.
- `ingest.submit`: v3 takes `workflowId` only. The route has 4 path parameters.
- Generator images are not pinned (`version: latest`). Tested digests:
  `fern-typescript-sdk@sha256:d64042c9…a4aa`, `fern-cli-generator@sha256:99ca9cfa…217b`.
