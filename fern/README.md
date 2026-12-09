# Fern: SDK v4 and the `lorikeet` CLI

Fern generates the TypeScript SDK v4 and the Rust `lorikeet` CLI from the public OpenAPI spec
(`optechai/docs`, `api-reference/openapi.json`; snapshot in `fern/openapi.json`). The generated code is not committed yet. CI: `.github/workflows/fern.yml`.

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
yarn fern:sdk    # = scripts/fern-generate ts: SDK v4 + parity gate (spec: fern/openapi.json)
yarn fern:cli    # = scripts/fern-generate cli, then cargo build
scripts/fern-generate ts ../docs/api-reference/openapi.json   # refresh the spec snapshot first
```

## Account, network and telemetry

- No Fern account, login or `FERN_TOKEN` is needed. `fern generate --local` runs the generators in Docker on our machine.
- Tested offline (9 Dec 2026): the CLI in a namespace with no network, and generator containers with no network, produced both outputs.
- Network is needed only to download `fern-api` from npm and the generator images from Docker Hub.
- Telemetry (PostHog) is on by default. `scripts/fern-generate` and CI set `FERN_TELEMETRY_DISABLED=1` and `FERN_DISABLE_TELEMETRY=true`.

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

## Signing: what Fern does not do

| #   | Need                                            | Fern                                                                                | Our fix                                                                   | Upstream ask to Fern                                                     |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | SDK signs the raw body (`x-lorikeet-signature`) | No signing hook. The spec scheme becomes a static header option                     | `fern/ts/signing-fetch.ts` through the `fetch` option. Retries sign again | A before-request hook that gets the serialized body                      |
| 2   | CLI signs the raw body                          | `auth_provider` hook exists, but the executor runs auth before it attaches the body | `fern/cli/auth-after-body.patch` + `signing.rs`                           | Run auth after the body, or pass the body bytes to `AuthProvider::apply` |
| 3   | CLI stores the client secret                    | `lorikeet auth login` keyring does not know our custom scheme                       | `LORIKEET_CLIENT_SECRET` env var only                                     | Keyring support for custom auth providers                                |
| 4   | Customers verify webhooks that Lorikeet signs   | The spec has no `webhooks`, so Fern generates no verify helper                      | Keep `generateSignature` as custom code in v4                             | None                                                                     |
| 5   | Non-JSON bodies (upload, stream)                | Not in the public spec today                                                        | The signer throws on FormData, Blob and streams                           | None                                                                     |

## Known gaps

- Spec source: `fern/openapi.json` is the docs spec (optechai/docs `api-reference/openapi.json`). The server spec (`/api-json`) leaves out request bodies and query parameters for the config API routes, so it cannot replace the docs spec yet. `scripts/fern-spec.mjs <server-openapi.json>` adds the routes in its `ADD` list from the server spec. Today that is `PATCH /v1/conversation/{conversationId}` (CSAT).
- `ingest.submit`: v3 takes `workflowId` only. The route has 4 path parameters.
- Generator images are not pinned (`version: latest`). Tested digests:
  `fern-typescript-sdk@sha256:d64042c9…a4aa`, `fern-cli-generator@sha256:99ca9cfa…217b`.
