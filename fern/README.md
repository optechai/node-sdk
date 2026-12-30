# Fern: SDK and the `lorikeet` CLI

Fern generates the TypeScript SDK (v4) and the Rust `lorikeet` CLI from the public OpenAPI spec.
The SDK is committed in `src/fern` (`scripts/fern-generate ts`); CI fails when it differs from the
generator output. The CLI is not committed yet.
The generator formats its output only when its container has network access. When the check
fails, the CI log prints the patch to apply. CI: `.github/workflows/fern.yml`.

## Spec source

There is one spec. `optechai/support` generates it from the api-contract zod schemas and the
controllers, commits it as `apps/server/src/openapi/public.json` (a test fails on drift), and the
API serves it at https://api.lorikeetcx.ai/openapi.json. The docs read the same URL.

`fern/openapi.json` is that spec at one point in time, so each release pins one spec.
`fern/openapi.source.json` records its URL and sha256. Nobody edits these files by hand.
`.github/workflows/fern-spec-sync.yml` fetches the URL on a schedule (or by hand), and when the spec
changed it runs the gates and opens a PR. GitHub does not start other workflows on a PR that
`GITHUB_TOKEN` opens, so the sync job runs the gates itself. The repository setting "Allow GitHub
Actions to create and approve pull requests" must be on.

```mermaid
flowchart LR
  S["support: public.json"] -- deploy --> U["api.lorikeetcx.ai/openapi.json"]
  U -- "fern-spec-sync.yml" --> F["fern/openapi.json + openapi.source.json"]
  F --> N["scripts/fern-names.mjs: openapi-overrides.yml"]
  N --> G["fern generate --local (Docker)"]
  G --> T["src/fern: parity gate"]
  G --> C[".fern-out/cli: patch + signing.rs, cargo build"]
```

`scripts/fern-names.mjs` leaves out the consumer calling API (`/v1/consumer/*`, its own spec), sign-up and showcase routes, and
routes that need other credentials (security events).

## Names

Each route in `optechai/support` declares its name: `@PublicApi({ sdk: 'guardrails.discardDraft' })`,
or `sdk: false` for a route outside the SDK. The spec carries it as `x-fern-sdk-group-name` and
`x-fern-sdk-method-name`, and `scripts/fern-names.mjs` reads it from there. For an operation with no
name in the spec, the script falls back to the v3 name (`fern/v3-api.md`) or an entry in `EXTRA`,
then the 4.1 rename in `scripts/fern-renames.mjs`. The fallback goes when the pinned spec has every name.
It writes method names in kebab case. Fern gives the SDK the camel-case form (`discardDraft`)
and the CLI the kebab-case form (`discard-draft`), so the two surfaces always match.

The CLI takes the resource ID as a positional argument: `lorikeet concierges get cng_1`,
`lorikeet concierges publish cng_1`. `fern/cli/main.patch` turns on Fern's OperationId naming
mode, which makes the trailing path parameter positional and keeps our group and method names.
`fern/cli/positional-ids.patch` also makes the only path parameter of an action route
(`/v1/concierges/{conciergeId}/publish`) positional. The `--concierge-id` flag still works.

## Generate

Docker must run.

```sh
scripts/fern-spec-sync   # update fern/openapi.json from the URL
yarn fern:sdk            # = scripts/fern-generate ts: SDK + parity gate
yarn fern:cli            # = scripts/fern-generate cli, then cargo build
```

## Account, network and telemetry

- No Fern account, login or `FERN_TOKEN` is needed. `fern generate --local` runs the generators in Docker on our machine.
- Tested offline (9 Dec 2026): the CLI in a namespace with no network, and generator containers with no network, produced both outputs.
- Network is needed only to download `fern-api` from npm and the generator images from Docker Hub.
- Telemetry (PostHog) is on by default. `scripts/fern-generate` and CI set `FERN_TELEMETRY_DISABLED=1` and `FERN_DISABLE_TELEMETRY=true`.

## Gates

| Gate                            | Check                                           | Result                                       |
| ------------------------------- | ----------------------------------------------- | -------------------------------------------- |
| v3 parity                       | `scripts/fern-parity.mjs`                       | 89 of 91 pass. 2 known gaps are in `ALLOWED` |
| HMAC signing, SDK               | `tests/sdk.test.ts` with `src/signing-fetch.ts` | PASS                                         |
| HMAC signing, CLI               | `fern/smoke/cli.sh` with `fern/cli/signing.rs`  | PASS, with `fern/cli/auth-after-body.patch`  |
| SSE `conversation.streamEvents` | `tests/sdk.test.ts` and `fern/smoke/cli.sh`     | PASS                                         |

Run the CLI smoke test against the mock server: `node fern/smoke/mock-server.mjs &`.

## Why the CLI has a patch

The generated CLI runtime calls the auth provider before it attaches the request body.
`x-lorikeet-signature` is an HMAC of the body, so the signer must run after the body.
`auth-after-body.patch` moves that call. `main.patch` replaces the static signature header
with the `LorikeetSignature` provider, and reads `LORIKEET_CLIENT_ID` and `LORIKEET_CLIENT_SECRET`.
Remove the patch when Fern runs auth after the body.

## Browser sign-in

`main.patch` also adds Fern's `PkceLoginFlow` (`fern/cli/oauth.rs`), so `lorikeet auth login`
opens the browser, the user signs in and picks a workspace on Clerk's consent page, and the CLI
keeps Clerk's tokens in the OS keyring and refreshes them. The CLI asks Clerk for a token for
`${LORIKEET_BASE_URL}/v1`, and the API checks each token with Clerk on every request, so AU and EU
users set `LORIKEET_BASE_URL` before they sign in. Staging has its own Clerk instance.
`LORIKEET_CLERK_ISSUER`, `LORIKEET_CLERK_CLIENT_ID` and `LORIKEET_APP_URL` point the CLI at a
development instance; after sign-in the browser lands on the web app's `/oauth-complete` page. An
API key pair in `LORIKEET_CLIENT_ID` and `LORIKEET_CLIENT_SECRET` wins over a login. A login token
is sent unsigned; the API refuses a signature with it. The smoke test drives the flow with `fern/smoke/fake-browser.sh`.

Tokens go only to the OS keyring. Fern falls back to a file when there is no keyring;
`oauth::use_os_keyring_only()` removes that fallback. Without a keyring, `lorikeet auth login`
stops before it opens the browser and tells the user to set the API key env vars. The Linux
release builds are musl, and Fern has no OS keyring on musl, so on Linux the CLI uses env vars
only. The smoke test runs in a private gnome-keyring (`fern/smoke/with-keyring.sh`) and checks
that a run with no keyring refuses and writes no file.

## Signing: what Fern does not do

| #   | Need                                            | Fern                                                                                | Our fix                                                                                                                                                     | Upstream ask to Fern                                                     |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | SDK signs the raw body (`x-lorikeet-signature`) | No signing hook. The spec scheme becomes a static header option                     | `src/signing-fetch.ts` through the `fetch` option. Retries sign again                                                                                       | A before-request hook that gets the serialized body                      |
| 2   | CLI signs the raw body                          | `auth_provider` hook exists, but the executor runs auth before it attaches the body | `fern/cli/auth-after-body.patch` + `signing.rs`                                                                                                             | Run auth after the body, or pass the body bytes to `AuthProvider::apply` |
| 3   | CLI stores the client secret                    | `lorikeet auth login` keyring does not know our custom scheme                       | `fern/cli/signing.rs` reads `LORIKEET_CLIENT_SECRET`, else the keyring slot that `lorikeet auth login --with-token --scheme lorikeetSignatureAuthV1` writes | Keyring support for custom auth providers                                |
| 4   | Customers verify webhooks that Lorikeet signs   | The spec has no `webhooks`, so Fern generates no verify helper                      | Keep `generateSignature` as custom code in v4                                                                                                               | None                                                                     |
| 5   | Non-JSON bodies (upload, stream)                | Not in the public spec today                                                        | The signer throws on FormData, Blob and streams                                                                                                             | None                                                                     |

## Known gaps

- `customer.updateByQuery` (`PUT /v1/customer`) cannot set `subscriberCustomerId`: it is also the query parameter that finds the customers, and Fern puts query parameters and body fields in one object. Use `customer.update(id, ...)` to change it. `scripts/fern-names.mjs` leaves such body fields out.
- A git worktree needs `yarn install --ignore-scripts`: the `prepare` script swaps the checkout.
- `ingest.submit`: v3 takes `workflowId` only. The route has 4 path parameters.
- Generator images are not pinned (`version: latest`). Tested digests:
  `fern-typescript-sdk@sha256:d64042c9…a4aa`, `fern-cli-generator@sha256:99ca9cfa…217b`.

## Release the CLI

Publish a GitHub release with a tag `cli-v<version>`, for example `cli-v0.1.0`.
`.github/workflows/publish-cli.yml` then builds 5 binaries (Linux x64 and arm64 static, macOS
arm64 and x64, Windows x64), adds them to the release, and publishes to npm:

| Package                             | Holds                                                                                                |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `@lorikeetai/cli`                   | `lorikeet` command (a small Node launcher). Depends on the 5 packages below as optional dependencies |
| `@lorikeetai/cli-<platform>-<arch>` | The binary for one platform. npm installs only the one that matches                                  |

SDK releases (`v<version>`) do not start this workflow. A pull request that changes the release
path runs it as a dry run. `scripts/cli-npm-pack.mjs` makes the npm packages.

npm auth: the `NPM_CLI_BOOTSTRAP_TOKEN` secret for the first publish of each of the 6 packages,
then OIDC trusted publishing with `publish-cli.yml` as the trusted publisher of each package.
