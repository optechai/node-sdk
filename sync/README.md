# Lorikeet sync

Keep your Lorikeet concierges, skills, API tools, guardrails and message checks in your repository as Markdown. A GitHub Action checks each pull request, publishes on merge, and opens a pull request each night with any edits made in the Lorikeet app.

## Files

One Markdown (`.md` or `.mdx`) file per object. The folder says what it is, the file name is its name, and the body is its text.

```text
lorikeet/
  support.md                 # a concierge: any file at the top of the folder
  skills/refund-policy.md
  tools/remove_member.md     # points at an operation in your OpenAPI file
  guardrails/no-medical-advice.md
  message-checks/legal-threat.md
openapi.yaml                 # your own spec, wherever it already lives
```

Front matter is optional. Add a field only when you need it:

| Folder                | Body                                       | Front matter                                                                                  |
| --------------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------- |
| top level (concierge) | Instructions                               | `description` (needed to create one), `brand` (when the workspace has several brands), `name` |
| `skills/`             | Instructions                               | `description` (needed), `name`                                                                |
| `tools/`              | What the tool does, for the concierge      | `operation: openapi.yaml#operationId`, `writes`, `outputs`, `auth`                            |
| `guardrails/`         | What to look for in Lorikeet's reply       | `action`, `steer`, `concierges`, `phrases`, `active`, `priority`                              |
| `message-checks/`     | What to look for in the customer's message | Same as guardrails, plus `after-escalation` for an alert                                      |

- **Name:** the file name, unless `name:` says otherwise. A file name like `refund-policy.md` can carry `name: Refund policy`.
- **Skills of a concierge:** the `/skill` and `/(Skill name)` mentions in its instructions.
- **Tools:** `operation` is relative to the repository root. The method, path, server URL, path and required query parameters, and JSON body fields come from the operation. `writes` defaults to true for anything but `GET`. The auth config is the one in Lorikeet whose allowed hosts include the server's host; add `auth: <auth config ID>` only when several match, or `auth: none`.
- **Guardrails and message checks:** `action` is `escalate` (the default), `steer` (with `steer:` what to do instead), `alert` (with `slack:` and `tags:`), `run-workflow` (with `workflow:`) or `add-escalation`. They run on every concierge in the folder unless `concierges:` lists some. `phrases:` makes it a phrase match instead of a model check.

## Commands

```sh
npx @lorikeetai/sync pull             # write the workspace to lorikeet/
npx @lorikeetai/sync push --dry-run   # check the files and show what would change
npx @lorikeetai/sync push             # save drafts and publish
```

Set `LORIKEET_CLIENT_ID` and `LORIKEET_CLIENT_SECRET` to a Full access key, and `LORIKEET_BASE_URL` for the AU or EU region.

`push` publishes tools, then skills, then guardrails and message checks, then concierges. It stops on an object that has an open draft made in the app. With `--since <commit>`, it also stops on an object that was changed and published in the app after that commit. `--force` overrides both. A file with an error stops the whole push before anything is written.

## GitHub Action

```yaml
name: Lorikeet
on:
  pull_request:
  push:
    branches: [main]
  schedule:
    - cron: '0 17 * * *'
  workflow_dispatch:
permissions:
  contents: write
  pull-requests: write
jobs:
  sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: optechai/node-sdk/sync@main
        with:
          command: ${{ github.event_name == 'pull_request' && 'check' || github.event_name == 'push' && 'deploy' || 'pull' }}
          client-id: ${{ secrets.LORIKEET_CLIENT_ID }}
          client-secret: ${{ secrets.LORIKEET_CLIENT_SECRET }}
```

- **Pull request:** a dry run, and one comment with what would change or what to fix.
- **Merge to main:** push and publish, with the commit as the version note.
- **Every night, or by hand:** pull, then open or update one pull request named "Edits made in Lorikeet". Run it by hand once to start from an existing workspace.

## Not yet

Outcomes, channels, code tools, integrations and knowledge stay in the app. Tests run in the app or through the API. Deleting a file does not delete the object in Lorikeet.
