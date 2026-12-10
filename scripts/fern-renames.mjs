// 4.1 renames: the SDK and CLI name of each 4.0 method that 4.1 changes.
// fern-names.mjs applies them, fern-parity.mjs checks every v3 method under its 4.1 name,
// and fern/MIGRATION-4.1.md lists them. Keys and values use the SDK (camel-case) form.

/** 4.0 top-level group -> 4.1 group. Resource groups are plural nouns. */
export const GROUP_RENAMES = { conversation: 'conversations', customer: 'customers' };

/** 4.0 "group.method" -> 4.1 method. One action has one verb in every channel. */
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

/** [4.0 group path, 4.0 method] -> [4.1 group path, 4.1 method]. */
export function v41Name(group, method) {
  const key = `${group.join('.')}.${method}`;
  const [top, ...rest] = group;
  return [[GROUP_RENAMES[top] ?? top, ...rest], METHOD_RENAMES[key] ?? method];
}

/** `discardDraft` -> `discard-draft`. Fern gives the SDK the camel-case form and the CLI this form. */
export const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
