# Upgrade from 4.0 to 4.1

4.1 changes names only. Requests, responses, signing and retries do not change.
The `lorikeet` CLI uses the same names in kebab case (`client.skills.discardDraft` is `lorikeet skills discard-draft`).
`scripts/fern-renames.mjs` holds the list below.

## Rules

| Rule                                    | Example                          |
| --------------------------------------- | -------------------------------- |
| A resource group is a plural noun       | `conversations`, `customers`     |
| One action has one verb in all channels | `start`, `send`, `startOutbound` |
| `get(id)` gets one item by its ID       | `customers.get(id)`              |

## Renamed

| 4.0                              | 4.1                                    |
| -------------------------------- | -------------------------------------- |
| `client.conversation.*`          | `client.conversations.*`               |
| `client.customer.*`              | `client.customers.*`                   |
| `conversation.chat.generate`     | `conversations.chat.send`              |
| `conversation.email.generate`    | `conversations.email.send`             |
| `conversation.voice.create`      | `conversations.voice.start`            |
| `conversation.voice.web.create`  | `conversations.voice.web.start`        |
| `conversation.email.outbound`    | `conversations.email.startOutbound`    |
| `conversation.sms.outbound`      | `conversations.sms.startOutbound`      |
| `conversation.voice.outbound`    | `conversations.voice.startOutbound`    |
| `conversation.whatsapp.outbound` | `conversations.whatsapp.startOutbound` |
| `customer.getById(id)`           | `customers.get(id)`                    |
| `customer.get(query)`            | `customers.getByQuery(query)`          |
| `customer.token`                 | `customers.createToken`                |

Types in the renamed groups move to `Lorikeet.conversations` and `Lorikeet.customers`.
Request types that Fern names from the group take the plural, for example
`ListConversationRequest` is now `ListConversationsRequest`.

## Find the calls to change

```sh
grep -rnE '\.(conversation|customer)\.' src/
```
