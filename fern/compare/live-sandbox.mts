// Live check of v4 against a sandbox workspace. It writes, so use a sandbox key only.
// - Skill: create a draft, get it, update it, delete it (nothing goes live).
// - Errors: a missing Concierge throws NotFoundError with statusCode 404.
// - Chat: create a test customer, start a chat on an existing chat channel, stream events
//   with streamEvents, send one message, wait for the agent reply. Then chat.message (poll).
//   The test customer and conversations stay in the workspace (the API cannot delete them).
// Usage: LORIKEET_CLIENT_ID=... LORIKEET_CLIENT_SECRET=... npx tsx fern/compare/live-sandbox.mts
import { createRequire } from 'node:module';
import type { Channel } from '../../src/index.ts';

// src/ is CommonJS. An ES module import does not see the names that it re-exports through
// `export *` (NotFoundError), so load it with require. The built package has no such problem.
const { Lorikeet, NotFoundError } = createRequire(import.meta.url)(
  '../../src/index.ts',
) as typeof import('../../src/index.ts');

const client = new Lorikeet();
let failed = 0;
async function check(name: string, fn: () => Promise<string | void>) {
  const start = Date.now();
  try {
    const note = await fn();
    console.log(`PASS ${name} (${Date.now() - start} ms)${note ? `: ${note}` : ''}`);
  } catch (e: any) {
    failed++;
    console.log(`FAIL ${name}: ${e?.statusCode ?? ''} ${e?.message ?? e}`.slice(0, 300));
  }
}

const stamp = new Date().toISOString();

await check('skills: create draft, get, update, delete', async () => {
  const skill = await client.skills.create({
    name: `SDK v4 live test ${stamp}`,
    description: 'Created by node-sdk fern/compare/live-sandbox.mts. Safe to delete.',
    instructions: 'Say hello.',
  });
  try {
    const got = await client.skills.get(skill.id, { version: 'draft' });
    if (got.id !== skill.id) throw new Error('get returned another skill');
    const updated = await client.skills.update(skill.id, { instructions: 'Say hello twice.' });
    if (updated.id !== skill.id) throw new Error('update returned another skill');
  } finally {
    await client.skills.delete(skill.id);
  }
  return `skill ${skill.id} created and deleted`;
});

await check('errors: missing Concierge throws NotFoundError 404', async () => {
  try {
    await client.concierges.get('00000000-0000-4000-8000-000000000000');
  } catch (e: any) {
    if (e instanceof NotFoundError && e.statusCode === 404) return;
    throw new Error(`got ${e?.constructor?.name} ${e?.statusCode}`);
  }
  throw new Error('no error');
});

// list() returns summaries without publicKey, so get each chat channel.
const channels = (await client.channels.list()) as any;
const summaries: any[] = Array.isArray(channels) ? channels : channels.channels ?? channels.data ?? [];
let chat: Channel.Chat | undefined;
for (const c of summaries.filter((c) => c.mode === 'CHAT')) {
  const full = (await client.channels.get(c.id)) as Channel;
  if (full.mode === 'CHAT' && full.publicKey) {
    chat = full;
    break;
  }
}

if (!chat) {
  console.log('SKIP chat: no chat channel with a publicKey in this workspace');
} else {
  const customer = await client.customers.create({ displayName: `SDK v4 live test ${stamp}` });

  await check('chat: start, streamEvents, generate, agent reply on the stream', async () => {
    const { conversationId } = await client.conversations.chat.start({
      customerId: customer.id,
      publicKey: chat.publicKey!,
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 120_000);
    const stream = await client.conversations.streamEvents(
      conversationId,
      { types: 'message,conversation' },
      { abortSignal: controller.signal },
    );
    await client.conversations.chat.send({ conversationId, message: 'What can you help me with?' });
    const seen: string[] = [];
    let reply = '';
    try {
      for await (const event of stream as AsyncIterable<any>) {
        seen.push(event.type);
        if (event.type === 'message.completed' && event.data?.role !== 'customer') {
          reply = String(event.data?.content ?? '');
          break;
        }
        if (event.type === 'conversation.escalated' || event.type === 'conversation.closed') break;
      }
    } finally {
      clearTimeout(timer);
      controller.abort();
    }
    if (!seen.length) throw new Error('no events');
    return `conversation ${conversationId}; events ${[...new Set(seen)].join(', ')}; reply ${
      reply.length
    } chars`;
  });

  await check('chat: message (generate + poll)', async () => {
    const { conversationId } = await client.conversations.chat.start({
      customerId: customer.id,
      publicKey: chat.publicKey!,
    });
    const r = await client.conversations.chat.message(
      { conversationId, message: 'Hello' },
      { timeout: 120_000 },
    );
    return `conversation ${conversationId}; latestMessageType ${r?.latestMessageType}; status ${r?.status}`;
  });
}

console.log(failed ? `${failed} check(s) failed` : 'All checks passed');
process.exit(failed ? 1 : 0);
