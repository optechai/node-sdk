# Keep your agent in a repository: lorikeet pull and lorikeet push

`lorikeet pull` and `lorikeet push` keep your Lorikeet concierges, skills, API tools, guardrails, message checks and knowledge articles in your repository as Markdown. A GitHub Action runs them: it checks each pull request, publishes on merge, and opens a pull request each night with any edits made in the Lorikeet app.

## Files

One Markdown (`.md` or `.mdx`) file per object. The folder says what it is, the file name is its name, and the body is its text.

```text
lorikeet/
  CONCIERGE.md               # the concierge: name: in front matter, instructions in the body
  skills/refund-policy.md
  tools/get_order.md         # the request in front matter, the description in the body
  guardrails/no-medical-advice.md
  message-checks/legal-threat.md
  knowledge/Billing/refund-times.md   # an article in the Billing folder
```

Front matter is optional. Add a field only when you need it:

| File              | Body                                       | Front matter                                                                                           |
| ----------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------ |
| `CONCIERGE.md`    | Instructions                               | `name` (needed), `description` (needed to create one), `brand` (when the workspace has several brands) |
| `skills/`         | Instructions                               | `description` (needed), `name`                                                                         |
| `tools/`          | What the tool does, for the concierge      | `method`, `url`, `path`, `inputs`, `body`, `outputs`, `writes`, `auth`; or `operation` (OpenAPI)       |
| `guardrails/`     | What to look for in Lorikeet's reply       | `action`, `steer`, `concierges`, `phrases`, `active`, `priority`                                       |
| `message-checks/` | What to look for in the customer's message | Same as guardrails, plus `after-escalation` for an alert                                               |
| `knowledge/`      | The article's content                      | `title`, `classification` (`internal`), `labels`, `ticket-tags`, `other-titles`, `hidden`              |

- **Name:** the file name, unless `name:` says otherwise. A file name like `refund-policy.md` can carry `name: Refund policy`. `CONCIERGE.md` always sets `name:`.
- **More than one concierge:** add another `.md` file at the top of the folder, such as `billing.md`. `pull` writes the first concierge to `CONCIERGE.md` and the others beside it.
- **Skills of a concierge:** the `/skill` and `/(Skill name)` mentions in its instructions.
- **Guardrails and message checks:** `action` is `escalate` (the default), `steer` (with `steer:` what to do instead), `alert` (with `slack:` and `tags:`), `run-workflow` (with `workflow:`) or `add-escalation`. They run on every concierge in the folder unless `concierges:` lists some. `phrases:` makes it a phrase match instead of a model check.

### Knowledge articles

Knowledge syncs only when the project has a `knowledge/` folder. Add one (with a `.gitkeep` file, so git keeps it) and run `lorikeet pull` to start from the articles in Lorikeet.

```markdown
---
title: How long does a refund take?
labels: [billing]
other-titles:
  - When do I get my money back?
---

Refunds reach your card 5 to 7 days after we approve them.
```

- **Folders:** the folders under `knowledge/` are the article's folders in Lorikeet. `push` creates a folder that is missing. A folder that a knowledge source owns (a scraper or an integration) cannot take a file.
- **Title:** `title:` is the article's identity. Without it, the file name is the title. To rename an article, change `title:` in the same file: with `--since`, push renames the article and keeps its history.
- **Which articles:** articles written in Lorikeet or made from a ticket. Scraped and integration articles stay with their source, and a file cannot take one of their titles.
- **Live at once:** an article has no draft. `push` saves it live, sends the version it read as `baseVersion` so an edit made in the app at the same time is not overwritten, and writes the release as the version note.
- **`classification`:** `public` (the default) or `internal`. **`hidden`:** `true` leaves the article out of knowledge search.

### Tools

A tool file holds the request in its front matter. No OpenAPI file is needed:

```markdown
---
method: GET
url: https://api.acme.com/v1
path: /orders/{order_id}
inputs:
  order_id:
    type: string
    description: The order number the customer gives
---

Looks up an order by its number.
```

- **Inputs:** a `{name}` in `path` is filled from the input of that name. `body` is a JSON template for a request body. Every input is required unless `required:` lists fewer.
- **`writes`:** true by default for any method but `GET`. It tells Lorikeet the tool changes something.
- **`auth`:** the auth config in Lorikeet whose allowed hosts include the URL's host. Add `auth: <auth config ID>` only when several match, or `auth: none`.
- **OpenAPI, if you already keep a spec:** `operation: openapi.yaml#getOrder` in place of `method`, `url`, `path` and `inputs`. The path is relative to the repository root. The method, path, server URL, path and required query parameters, and JSON body fields come from the operation.

## Commands

```sh
lorikeet pull               # write the workspace to lorikeet/
lorikeet push --dry-run     # check the files and show what would change
lorikeet push               # save drafts and publish
lorikeet push --help
```

Set `LORIKEET_CLIENT_ID` and `LORIKEET_CLIENT_SECRET` to a Full access key, and `LORIKEET_BASE_URL` for the AU or EU region. `pull` and `push` do not use `lorikeet auth login` yet.

`pull` and `push` run in Node from the `@lorikeetai/cli` npm package (`sync/`). The native binary on its own (from the GitHub release) does not have them yet.

`push` publishes tools, then skills, then guardrails and message checks, then concierges. A file with an error stops the whole push before anything is written. If a request fails during the push, a concierge that uses a skill that failed is not changed, so it never goes live without that skill.

`push` skips an object that has an open draft made in the app, and reports it. With `--since <commit>`, it also skips an object that was changed and published in the app after that commit. A skipped object does not fail the command; a file or request error does (exit code 1). `--force` pushes skipped objects too. If `--since` cannot read the commit, push stops, unless you add `--force`.

**Renames:** with `--since <commit>`, a file renamed in a commit after that commit renames the object in Lorikeet, so it keeps its ID and history. Without `--since`, a renamed file creates a new object and the old one stays.

**Pull:** writes the live version of each object. It skips an object that was never published, sets every front matter key it manages from Lorikeet (so a value set back to its default in the app leaves the file), keeps other keys (such as a tool's `operation` or your own notes), and deletes no file. Files with no object in Lorikeet are listed, not removed.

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
  lorikeet:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: optechai/node-sdk/github-action@main
        with:
          command: ${{ github.event_name == 'pull_request' && 'check' || github.event_name == 'push' && 'deploy' || 'pull' }}
          client-id: ${{ secrets.LORIKEET_CLIENT_ID }}
          client-secret: ${{ secrets.LORIKEET_CLIENT_SECRET }}
```

- **Pull request:** `lorikeet push --dry-run`, and one comment with what would change or what to fix.
- **Merge to main:** `lorikeet push`, which publishes, with the commit as the version note.
- **Every night, or by hand:** `lorikeet pull`, then open or update one pull request named "Edits made in Lorikeet", with a list of what changed, what was skipped and which files are only in the repo. Run it by hand once to start from an existing workspace.

## Not yet

Outcomes, channels, code tools, integrations, scraped and integration articles, and knowledge sources stay in the app. Tests run in the app or through the API. Deleting a file does not delete the object in Lorikeet, and the next pull writes the file back. Delete or archive the object in the app too. This holds for articles and empty folders as well.
