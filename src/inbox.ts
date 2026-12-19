/** Inbox uses the authenticated Streamable HTTP transport on the public MCP endpoint. */
export const inboxActions = {
  list: ['list_help_desk_tickets', 'tickets:read'],
  teammates: ['list_help_desk_teammates', 'tickets:read'],
  search: ['search_tickets', 'tickets:read'],
  get: ['get_ticket', 'tickets:read'],
  messages: ['list_ticket_messages', 'tickets:read'],
  save: ['save_help_desk_ticket', 'tickets:write'],
  settings: ['get_help_desk_settings', 'manage:read'],
  'save-settings': ['save_help_desk_settings', 'manage:write'],
  tags: ['search_ticket_tags', 'tickets:read'],
  feedback: ['get_ticket_feedback', 'tickets:read'],
  'save-feedback': ['save_ticket_feedback', 'manage:write'],
  channels: ['list_channel_configs', 'manage:read'],
  'update-channel': ['update_channel_config', 'manage:write'],
  'publish-channel': ['publish_channel_config', 'manage:write'],
  'save-widget': ['save_chat_widget', 'manage:write'],
  email: ['get_email_channel', 'manage:read'],
  'save-email': ['save_email_channel', 'manage:write'],
} as const;

export type InboxAction = keyof typeof inboxActions;
export interface InboxOptions {
  baseURL?: string;
  clientID?: string;
  clientSecret?: string;
  /** A signed-in teammate token for personal views and watching. */
  accessToken?: string;
  fetch?: typeof fetch;
  timeout?: number;
}

// A stream can carry notifications before the response and remain open afterwards.
async function readRpc(response: Response, id: number) {
  if (response.headers.get('content-type')?.split(';')[0]?.trim().toLowerCase() !== 'text/event-stream') {
    return response.json();
  }
  if (!response.body) throw new Error('Missing Inbox event stream');
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let line = '';
  let afterCR = false;
  let data: string[] = [];
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error('Inbox stream closed before a matching response');
      for (const char of decoder.decode(value, { stream: true })) {
        const skip = afterCR && char === '\n';
        afterCR = char === '\r';
        if (skip) continue;
        if (char !== '\r' && char !== '\n') {
          line += char;
          continue;
        }
        if (!line) {
          const payload = data.join('\n');
          data = [];
          if (payload.trim()) {
            const message = JSON.parse(payload);
            if (message?.id === id && ('result' in message || 'error' in message)) return message;
          }
        } else if (line === 'data' || line.startsWith('data:')) {
          data.push(line.slice(5).replace(/^ /, ''));
        }
        line = '';
      }
    }
  } finally {
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export class Inbox {
  readonly #options: InboxOptions;
  constructor(options: InboxOptions) {
    this.#options = { ...options };
  }

  async call(action: InboxAction, input: Record<string, unknown> = {}): Promise<unknown> {
    if (!Object.prototype.hasOwnProperty.call(inboxActions, action)) throw new Error('Unknown Inbox action');
    const [name, scope] = inboxActions[action];
    const { accessToken, clientID, clientSecret, fetch: send = fetch, timeout = 60000 } = this.#options;
    const base = (this.#options.baseURL ?? 'https://api.lorikeetcx.ai').replace(/\/+$/, '');
    const signal = AbortSignal.timeout(timeout);
    const post = async (path: string, body: BodyInit, headers: Record<string, string>) => {
      const response = await send(base + path, { method: 'POST', redirect: 'error', signal, headers, body });
      if (!response.ok) throw new Error('Inbox ' + path + ' returned HTTP ' + response.status);
      return response;
    };
    let token = accessToken;
    if (!token) {
      if (!clientID || !clientSecret) throw new Error('Set Inbox accessToken or clientID and clientSecret');
      const auth = await post(
        '/v1/oauth/mcp/token',
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: clientID,
          client_secret: clientSecret,
          scope,
        }),
        {},
      );
      token = (await auth.json()).access_token;
      if (!token) throw new Error('Missing Inbox access token');
    }
    const headers: Record<string, string> = {
      Authorization: 'Bearer ' + token,
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
    };
    const rpc = async (method: string, params: object, id?: number) => {
      const response = await post('/v1/mcp', JSON.stringify({ jsonrpc: '2.0', method, params, id }), headers);
      if (id === undefined) return;
      const message = await readRpc(response, id);
      if (message.error) throw new Error(message.error.message);
      if (message.id !== id || !message.result) throw new Error('Invalid Inbox response');
      if (method === 'initialize') {
        const session = response.headers.get('mcp-session-id');
        if (session) headers['Mcp-Session-Id'] = session;
        headers['MCP-Protocol-Version'] = message.result.protocolVersion;
      }
      return message.result;
    };
    await rpc(
      'initialize',
      {
        protocolVersion: '2025-11-25',
        capabilities: {},
        clientInfo: { name: 'lorikeet-inbox', version: '1.0.0' },
      },
      1,
    );
    await rpc('notifications/initialized', {});
    const args = action === 'list' && !accessToken ? { view: 'team', ...input } : input;
    const result = await rpc('tools/call', { name, arguments: args }, 2);
    const text = result.content?.map((part: { text?: string }) => part.text).join('\n');
    if (result.isError) throw new Error(text || 'Inbox action failed');
    if (result.structuredContent !== undefined) return result.structuredContent;
    if (!text) throw new Error('Empty Inbox result');
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
}
