// Claims intake example: serves public/ and the /api routes that the page calls.
// Every Lorikeet request goes through @lorikeetai/node-sdk here, so the client secret never
// reaches the browser. The page only receives public keys and IDs.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Lorikeet, { LorikeetError } from '@lorikeetai/node-sdk';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
try {
  process.loadEnvFile(path.join(ROOT, '.env'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error; // No .env file: use the environment as it is.
}

const PORT = Number(process.env['PORT']) || 4400;
const CHAT_ENV = [
  'LORIKEET_CLIENT_ID',
  'LORIKEET_CLIENT_SECRET',
  'LORIKEET_CHAT_PUBLIC_KEY',
  'LORIKEET_CONCIERGE_ID',
];
const VOICE_ENV = [
  'LORIKEET_CLIENT_ID',
  'LORIKEET_CLIENT_SECRET',
  'LORIKEET_VOICE_PUBLIC_KEY',
  'LORIKEET_CONCIERGE_ID',
];

// A fictional customer. In your app, use the signed-in user: their own ID goes in
// subscriberCustomerId, so the chat and the call land on the same Lorikeet customer.
const CUSTOMER = {
  firstName: 'Sam',
  lastName: 'Example',
  email: 'sam@example.com',
  subscriberCustomerId: 'claims-intake-example',
};

// Attachments are sent inline as base64, and the API takes JSON bodies up to 10 MB.
const ATTACHMENT_NAME = /\.(pdf|png|jpe?g|weba|m4a|mp3|ogg|wav)$/i;
const MAX_ATTACHMENTS = 5;
const MAX_ATTACHMENT_BYTES = 7 * 1024 * 1024;

let client;
const lorikeet = () => (client ??= new Lorikeet()); // Reads LORIKEET_CLIENT_ID and LORIKEET_CLIENT_SECRET.

let customerPromise;
function customerId() {
  if (!customerPromise) {
    // customers.create finds the customer by subscriberCustomerId, or creates them.
    customerPromise = lorikeet()
      .customers.create(CUSTOMER)
      .then((customer) => customer.id);
    customerPromise.catch(() => (customerPromise = undefined));
  }
  return customerPromise;
}

// The server's credentials can read every conversation in the workspace, so the page may only
// use the conversations it started here. In your app, check them against the signed-in user.
const conversations = new Set();

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requireEnv(names) {
  const missing = names.filter((name) => !process.env[name]);
  if (missing.length) {
    throw new HttpError(
      503,
      `Set ${missing.join(', ')} in .env (see .env.example), then restart the server.`,
    );
  }
}

function requireConversation(id) {
  if (!conversations.has(id)) throw new HttpError(404, 'This server did not start that conversation.');
  return id;
}

const routes = {
  // What the page may show. Public keys and IDs only.
  'GET /api/config': () => {
    const missing = (names) => names.filter((name) => !process.env[name]);
    return {
      chat: { missing: missing(CHAT_ENV) },
      voice: {
        missing: missing(VOICE_ENV),
        publicKey: process.env['LORIKEET_VOICE_PUBLIC_KEY'] || null,
        agentId: process.env['LORIKEET_CONCIERGE_ID'] || null,
      },
    };
  },

  // Starts a chat. The concierge sends the first message.
  'POST /api/chat/start': async () => {
    requireEnv(CHAT_ENV);
    const { conversationId } = await lorikeet().conversations.chat.start({
      customerId: await customerId(),
      publicKey: process.env['LORIKEET_CHAT_PUBLIC_KEY'],
      conciergeId: process.env['LORIKEET_CONCIERGE_ID'],
      subject: 'Claim',
    });
    conversations.add(conversationId);
    return { conversationId };
  },

  // Sends the customer's message, with any documents or a voice note.
  'POST /api/chat/message': async (req) => {
    requireEnv(CHAT_ENV);
    const body = await readJson(req);
    const conversationId = requireConversation(body.conversationId);
    const attachments = Array.isArray(body.attachments) ? body.attachments : [];
    if (attachments.length > MAX_ATTACHMENTS)
      throw new HttpError(400, `Send up to ${MAX_ATTACHMENTS} files.`);
    let bytes = 0;
    for (const file of attachments) {
      if (
        typeof file?.name !== 'string' ||
        typeof file.base64 !== 'string' ||
        !ATTACHMENT_NAME.test(file.name)
      ) {
        throw new HttpError(400, 'Attach PDF, JPG or PNG documents, or an audio voice note.');
      }
      bytes += Buffer.byteLength(file.base64, 'base64');
    }
    if (bytes > MAX_ATTACHMENT_BYTES) throw new HttpError(413, 'Attach up to 7 MB at a time.');
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
    if (!message) throw new HttpError(400, 'Write a message.');

    await lorikeet().conversations.chat.send({
      conversationId,
      message,
      // The API stores each file and names its type from the file name's extension.
      ...(attachments.length && {
        attachments: attachments.map(({ name, base64 }) => ({ name, base64 })),
      }),
      ...(typeof body.timeZone === 'string' && { timeZone: body.timeZone }),
      // A picked quick reply names the agent message that offered it.
      ...(typeof body.quickReplyOf === 'string' && {
        origin: { type: 'quick_reply', messageId: body.quickReplyOf },
      }),
    });
    return { ok: true };
  },

  // The conversation so far. The page reloads it when the stream opens or sends stream.reset.
  'GET /api/chat/messages': async (req, url) => {
    requireEnv(CHAT_ENV);
    const conversationId = requireConversation(url.searchParams.get('conversationId'));
    const conversation = await lorikeet().conversations.chat.get({ conversationId });
    const roles = { CUSTOMER: 'customer', BOT_RESPONSE: 'agent' };
    const messages = (conversation?.messages ?? [])
      .filter((message) => roles[message.type])
      .map(({ id, type, content, createdAt, attachments, components, quickReplies }) => ({
        id,
        role: roles[type],
        content,
        createdAt,
        attachments: attachments ?? [],
        components: components ?? [],
        quickReplies: quickReplies ?? [],
      }));
    return { messages };
  },

  // Relays the conversation's events to the page as server-sent events. The SDK reconnects to
  // Lorikeet with Last-Event-ID and continues after the last event it received.
  'GET /api/chat/events': async (req, url, res) => {
    requireEnv(CHAT_ENV);
    const conversationId = requireConversation(url.searchParams.get('conversationId'));
    const controller = new AbortController();
    req.on('close', () => controller.abort());
    const stream = await lorikeet().conversations.streamEvents(
      conversationId,
      {},
      { abortSignal: controller.signal },
    );
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });
    res.write(': connected\n\n');
    const keepalive = setInterval(() => res.write(': keepalive\n\n'), 20_000);
    try {
      for await (const event of stream) res.write(`data: ${JSON.stringify(event)}\n\n`);
    } catch (error) {
      if (!controller.signal.aborted) console.error('Event stream ended:', describe(error));
    } finally {
      clearInterval(keepalive);
      res.end();
    }
  },

  // A customer token for the Voice Widget, so the call lands on the same customer as the chat.
  'POST /api/voice/token': async () => {
    requireEnv(VOICE_ENV);
    // customers.createToken() in 4.3.0 cannot read this response, because the API sends the
    // token as plain text. client.fetch() sends the same signed request and returns the Response.
    const response = await lorikeet().fetch('/v1/customer/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customerId: await customerId(), expiry: '1h' }),
    });
    const text = await response.text();
    if (!response.ok) throw new HttpError(502, `Lorikeet answered ${response.status} to the token request.`);
    return { token: text.startsWith('"') ? JSON.parse(text) : text };
  },
};

const STATIC = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };

async function serveStatic(url, res) {
  const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  const file = path.join(ROOT, 'public', path.normalize(name));
  const type = STATIC[path.extname(file)];
  if (!type || !file.startsWith(path.join(ROOT, 'public') + path.sep)) return send(res, 404, 'Not found');
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'Cache-Control': 'no-store' });
    res.end(data);
  } catch {
    send(res, 404, 'Not found');
  }
}

async function readJson(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 10 * 1024 * 1024) throw new HttpError(413, 'The request is too large.');
  }
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw new HttpError(400, 'Send JSON.');
  }
}

function send(res, status, body) {
  const json = typeof body !== 'string';
  res.writeHead(status, {
    'Content-Type': json ? 'application/json; charset=utf-8' : 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(json ? JSON.stringify(body) : body);
}

function describe(error) {
  if (error instanceof LorikeetError) return `Lorikeet answered ${error.statusCode ?? 'with an error'}`;
  return error?.message ?? String(error);
}

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const route = routes[`${req.method} ${url.pathname}`];
  if (!route) {
    if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'No such route.' });
    return serveStatic(url, res);
  }
  try {
    const body = await route(req, url, res);
    if (body !== undefined) send(res, 200, body);
  } catch (error) {
    if (res.headersSent) return res.end();
    if (error instanceof HttpError) return send(res, error.status, { error: error.message });
    console.error(`${req.method} ${url.pathname} failed:`, describe(error));
    send(res, 502, { error: `${describe(error)}. See the server log.` });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Claims intake example on http://localhost:${PORT}`));
