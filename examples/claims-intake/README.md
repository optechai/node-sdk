# Claims intake with chat, voice and documents

A small web app where a customer makes a claim by chat or by voice, and hands over documents either way. A Node server calls Lorikeet with `@lorikeetai/node-sdk`, and the page embeds the Lorikeet Voice Widget inline. It has no build step and no dependency besides the SDK.

The customer, Sam, is fictional. Use it as a reference for wiring these features into your own app.

## What it shows

- **Choosing chat or voice.** The first screen offers both, and says which environment variables a mode still needs.
- **Chat over the public API.** The server starts a conversation with `conversations.chat.start()`, sends the customer's messages with `conversations.chat.send()` and relays `conversations.streamEvents()` to the page. The page draws:
  - replies as they stream in (`message.created`, `message.delta`, `message.completed`), with `card` components at their `textOffset`;
  - quick replies on the latest agent message, sent back with `origin: { type: 'quick_reply', messageId }`;
  - the customer's documents, sent as base64 attachments;
  - voice notes recorded in the browser, with their transcript once `message.transcribed` reports it.
- **The Voice Widget inline.** The page loads `https://resources.lorikeetcx.ai/voice-widget.js` and calls `init()` with `container`, `agentId` (the concierge) and a customer `token` that the server creates. It draws the live transcript from `transcript_change` events next to the widget.
- **Documents during a call.** _Share documents_ calls `sendFiles()` while the call is live. The agent reads the files and talks about them once the caller stops speaking.
- **Pause and Resume.** The page draws its own buttons for `pause()` and `resume()`, labelled from `state.paused` in `call_state_change`.

The client secret stays on the server. The page only receives public keys and IDs.

## Prerequisites

- Node.js 20.12 or later.
- An API key (client ID and secret). See [Manage API keys](https://docs.lorikeetcx.ai/guides/manage-api-keys).
- A published concierge that answers both chat and voice. See [Referencing a concierge in the API](https://docs.lorikeetcx.ai/training/concierge#referencing-a-concierge-in-the-api).
- A chat channel's public key, on the concierge's brand. See [SDK installation](https://docs.lorikeetcx.ai/integration/sdk/installation).
- A Voice Widget's public key, on the same brand. In **Integrations**, open **Lorikeet Voice** and click **Create voice widget**. See [Start a call](https://docs.lorikeetcx.ai/integration/sdk/in-app-voice/start-a-call#prerequisites).

You can run chat with only the chat key, or voice with only the Voice Widget key.

## Environment variables

| Variable                    | Used for                                                         |
| --------------------------- | ---------------------------------------------------------------- |
| `LORIKEET_CLIENT_ID`        | The API key's client ID. Read by the SDK.                        |
| `LORIKEET_CLIENT_SECRET`    | The API key's secret. Read by the SDK, which signs each request. |
| `LORIKEET_CHAT_PUBLIC_KEY`  | `publicKey` when starting a chat.                                |
| `LORIKEET_VOICE_PUBLIC_KEY` | `public_key` for the Voice Widget.                               |
| `LORIKEET_CONCIERGE_ID`     | `conciergeId` for the chat, and `agentId` for the Voice Widget.  |
| `LORIKEET_BASE_URL`         | Optional. Defaults to `https://api.lorikeetcx.ai`.               |
| `PORT`                      | Optional. Defaults to `4400`.                                    |

## Run it locally

```sh
cd examples/claims-intake
cp .env.example .env   # then fill in .env
npm install
npm start
```

Open http://localhost:4400. The browser asks for the microphone when you record a voice note or start a call. Browsers allow the microphone on `localhost`, but other hosts need HTTPS.

When a variable is missing, the server still starts. The page disables the mode that needs it, and the API routes answer `503` with the names of the missing variables.

## Features your Lorikeet team turns on

Some of what the example draws only arrives once Lorikeet turns it on for your workspace. Without it, the page still works and shows less.

| Feature                        | Without it                                                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| Quick replies on the API       | `quickReplies` is always empty, so no buttons appear.                                    |
| Voice note transcript status   | Audio attachments have no `transcriptStatus`, so the page does not show _Transcribing…_. |
| Voice Widget transcript events | The widget sends no `transcript_change` events, so the live transcript stays empty.      |
| Voice Widget pause             | `pause()` and `resume()` do nothing, and the button keeps saying _Pause_.                |
| Voice Widget files             | `sendFiles()` rejects with the code `not_available`, and the page says so.               |

Cards appear when your concierge uses rich components. See [Rich components](https://docs.lorikeetcx.ai/integration/widget/rich-components).

## SDK version

The example needs `@lorikeetai/node-sdk` 4.3.0 or later. Each SDK method it calls is in 4.3.0, but these parts of the API are newer than the 4.3.0 types:

- base64 attachments (`{ name, base64 }`) and `origin: { type: 'quick_reply', messageId }` on `chat.send()`;
- `components`, `quickReplies` and `transcriptStatus` on messages, and the `message.transcribed` event.

  4.3.0 sends and returns them unchanged, so this JavaScript example uses them as they are. In TypeScript, wait for an SDK release with the newer types, or widen the types yourself.

Two more points about 4.3.0:

- `customers.createToken()` does not return the token, because the API answers with the token as plain text. The server calls the same endpoint with `client.fetch()`, which signs the request the same way. See `POST /api/voice/token` in [server.mjs](server.mjs).
- 4.3.0 has no method for `POST /v1/conversation/voice/attachments`, which shares files with a call from your server. The example shares them from the browser with `sendFiles()` instead.

## How it fits together

| Route                    | What it does                                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| `GET /api/config`        | Which modes are configured, the Voice Widget's public key, and the concierge ID.               |
| `POST /api/chat/start`   | Finds or creates the customer (`customers.create`), then `conversations.chat.start`.           |
| `POST /api/chat/message` | `conversations.chat.send`, with any attachments, the time zone and a quick reply's origin.     |
| `GET /api/chat/events`   | Relays `conversations.streamEvents` to the page as server-sent events.                         |
| `GET /api/chat/messages` | `conversations.chat.get`. The page reloads it when the stream opens, and after `stream.reset`. |
| `POST /api/voice/token`  | A one-hour customer token for the Voice Widget, for the same customer as the chat.             |

Before you build on it:

- Put the routes behind your own sign-in, and create the customer from the signed-in user rather than the fixed one in `server.mjs`.
- The server's credentials can read every conversation in your workspace. The example only serves conversations it started. Your app should check that each one belongs to the signed-in user.
- Attachments travel as base64 in one JSON request, which the API limits to 10 MB, so the example accepts up to 7 MB of files per message.
- The page shows message text as plain text. Render it as Markdown in your app.

## Docs

- [Chat from your app](https://docs.lorikeetcx.ai/developers/guides/chat-from-your-app)
- [Start a conversation in chat mode](https://docs.lorikeetcx.ai/api-reference/conversation/new-chat)
- [Generate a new message](https://docs.lorikeetcx.ai/api-reference/conversation/post)
- [Poll for a new message](https://docs.lorikeetcx.ai/api-reference/conversation/get)
- [Stream conversation events](https://docs.lorikeetcx.ai/api-reference/conversation/stream-events)
- [Handling attachments](https://docs.lorikeetcx.ai/integration/sdk/attachments)
- [Create a new customer](https://docs.lorikeetcx.ai/api-reference/customer/new)
- [Create a signed token](https://docs.lorikeetcx.ai/api-reference/customer/token)
- [Share files with a live call](https://docs.lorikeetcx.ai/api-reference/conversation/voice-attachments)

The web Voice Widget's `init()` options, methods and events are not on docs.lorikeetcx.ai yet. This example follows Voice Widget 1.13.0, the version that `voice-widget.js` serves now.
