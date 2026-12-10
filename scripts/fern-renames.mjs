// v5 renames: the SDK and CLI name of each v4 method that v5 changes.
// fern-names.mjs applies them, fern-parity.mjs checks every v3 method under its v5 name,
// and fern/MIGRATION-v5.md lists them. Keys and values use the SDK (camel-case) form.

/** v4 top-level group -> v5 group. Resource groups are plural nouns. */
export const GROUP_RENAMES = { conversation: 'conversations', customer: 'customers' };

/** v4 "group.method" -> v5 method. One action has one verb in every channel. */
export const METHOD_RENAMES = {
  'conversation.chat.generate': 'send',
  'conversation.email.generate': 'send',
  'conversation.voice.create': 'start',
  'conversation.voice.web.create': 'start',
  'conversation.email.outbound': 'startOutbound',
  'conversation.sms.outbound': 'startOutbound',
  'conversation.voice.outbound': 'startOutbound',
  'conversation.whatsapp.outbound': 'startOutbound',
  'customer.getById': 'get',
  'customer.get': 'getByQuery',
  'customer.token': 'createToken',
};

/** [v4 group path, v4 method] -> [v5 group path, v5 method]. */
export function v5Name(group, method) {
  const key = `${group.join('.')}.${method}`;
  const [top, ...rest] = group;
  return [[GROUP_RENAMES[top] ?? top, ...rest], METHOD_RENAMES[key] ?? method];
}

/** `discardDraft` -> `discard-draft`. Fern gives the SDK the camel-case form and the CLI this form. */
export const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
