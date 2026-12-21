// The page: choose chat or voice, then run the claim in one of them.
// Chat goes through this example's /api routes, which call Lorikeet with the Node SDK.
// Voice runs in the Lorikeet Voice Widget, embedded inline in #voice-widget.
const $ = (id) => document.getElementById(id);

/** Builds an element. Text is always set as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.flat(Infinity).filter((child) => child != null && child !== false));
  return node;
}

let toastTimer;
function toast(text) {
  const box = $('toast');
  box.textContent = text;
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (box.hidden = true), 6000);
}

async function api(route, body) {
  const response = await fetch(route, {
    method: body === undefined ? 'GET' : 'POST',
    headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json.error || `The server answered ${response.status}.`);
  return json;
}

function show(screen) {
  for (const name of ['choose', 'chat', 'voice']) $(`screen-${name}`).hidden = name !== screen;
}

// ---------- Choose chat or voice ----------

let config;

async function init() {
  try {
    config = await api('/api/config');
  } catch (error) {
    toast(error.message);
    return;
  }
  for (const [mode, button] of [
    ['chat', 'start-chat'],
    ['voice', 'start-voice'],
  ]) {
    const { missing } = config[mode];
    $(button).disabled = missing.length > 0;
    $(`${mode}-setup`).textContent =
      missing.length ? `To try this, set ${missing.join(', ')} on the server.` : '';
  }
  $('start-chat').onclick = startChat;
  $('start-voice').onclick = startVoice;
  for (const back of document.querySelectorAll('.back')) back.onclick = goBack;
}

function goBack() {
  stopChat();
  stopVoice();
  show('choose');
}

// ---------- Chat ----------

const chat = {
  conversationId: null,
  events: null,
  order: [],
  messages: new Map(),
  files: [],
  sending: false,
};

async function startChat() {
  show('chat');
  setChatStatus('Starting…');
  try {
    const { conversationId } = await api('/api/chat/start', {});
    chat.conversationId = conversationId;
  } catch (error) {
    setChatStatus(`Could not start the chat. ${error.message}`);
    return;
  }
  setChatStatus('');
  const events = new EventSource(
    `/api/chat/events?conversationId=${encodeURIComponent(chat.conversationId)}`,
  );
  chat.events = events;
  // The concierge may greet before the stream opens, so read the conversation each time it (re)opens.
  events.onopen = () => loadMessages();
  events.onmessage = (message) => onChatEvent(JSON.parse(message.data));
}

function stopChat() {
  chat.events?.close();
  Object.assign(chat, { conversationId: null, events: null, order: [], messages: new Map(), files: [] });
  drawn.clear();
  $('messages').replaceChildren();
  $('chosen-files').replaceChildren();
  $('typing').hidden = true;
}

function setChatStatus(text) {
  $('chat-status').textContent = text;
}

async function loadMessages() {
  if (!chat.conversationId) return;
  try {
    const { messages } = await api(
      `/api/chat/messages?conversationId=${encodeURIComponent(chat.conversationId)}`,
    );
    for (const { id, ...message } of messages) upsertMessage(id, message);
    renderMessages();
  } catch (error) {
    toast(`Could not load the conversation. ${error.message}`);
  }
}

// The stream sends each event as { type, conversationId, createdAt, data }.
function onChatEvent({ type, data = {} }) {
  switch (type) {
    case 'message.created':
      upsertMessage(data.id, data);
      if (data.role !== 'customer' && data.content && !data.pending) setTyping(false);
      break;
    case 'message.delta': {
      const current = chat.messages.get(data.messageId)?.content ?? '';
      upsertMessage(data.messageId, {
        role: data.role,
        content: data.replace ? data.delta : current + data.delta,
      });
      setTyping(false);
      break;
    }
    case 'message.completed':
      // A reply that streamed in gets its components and quick replies here.
      upsertMessage(data.messageId, data);
      setTyping(false);
      break;
    case 'message.transcribed':
      // A voice note's transcript is ready, or will not come.
      upsertMessage(data.messageId, data);
      break;
    case 'agent.thinking':
      setTyping(true);
      break;
    case 'agent.typing':
      setTyping(data.state === 'started');
      break;
    case 'conversation.escalated':
      setTyping(false);
      setChatStatus('A person on the claims team will take it from here.');
      break;
    case 'conversation.closed':
    case 'conversation.unavailable':
      setTyping(false);
      setChatStatus('This conversation has ended.');
      chat.events?.close();
      break;
    case 'stream.reset':
      // Some events could not be replayed, so read the whole conversation again.
      loadMessages();
      return;
  }
  renderMessages();
}

function setTyping(on) {
  $('typing').hidden = !on;
}

// Merges what an event or a reload says about a message into what the page has.
function upsertMessage(id, update) {
  let message = chat.messages.get(id);
  if (!message) {
    message = { id, role: 'agent', content: '', attachments: [], components: [], quickReplies: [] };
    chat.messages.set(id, message);
    chat.order.push(id);
  }
  for (const key of ['role', 'content', 'pending', 'authorName', 'components', 'quickReplies']) {
    if (update[key] !== undefined) message[key] = update[key];
  }
  if (update.attachments) message.attachments = mergeAttachments(message.attachments, update.attachments);
}

// An event can arrive after the transcript it reports was already read, so a ready or
// unavailable transcript never goes back to pending.
function mergeAttachments(current, next) {
  return next.map((attachment) => {
    const known = current.find((a) => a.url === attachment.url);
    return known && known.transcriptStatus !== 'pending' && attachment.transcriptStatus === 'pending' ?
        known
      : attachment;
  });
}

// Redraws only the messages that changed, so a voice note that is playing keeps playing.
const drawn = new Map();

function renderMessages() {
  const latestId = chat.order.at(-1);
  let added = false;
  for (const id of chat.order) {
    const message = chat.messages.get(id);
    const latest = id === latestId;
    const key = JSON.stringify(message) + latest;
    const previous = drawn.get(id);
    if (previous?.key === key) continue;
    const node = el(
      'li',
      { className: `message ${message.role}${message.pending ? ' pending' : ''}` },
      el(
        'div',
        { className: 'who' },
        message.role === 'customer' ? 'You' : message.authorName || 'Claims assistant',
      ),
      renderContent(message),
      message.attachments.map(renderAttachment),
      // Quick replies stay usable only while their message is the latest one.
      latest && message.role !== 'customer' && renderQuickReplies(message),
    );
    if (previous) previous.node.replaceWith(node);
    else $('messages').append(node);
    added ||= !previous;
    drawn.set(id, { key, node });
  }
  if (added) $('messages').lastElementChild.scrollIntoView({ block: 'end' });
}

// Message text is Markdown. This example shows it as plain text, with each component at its textOffset.
function renderContent({ content = '', components = [] }) {
  const parts = [];
  let cursor = 0;
  for (const component of components) {
    const at = Number.isInteger(component.textOffset) ? component.textOffset : content.length;
    parts.push(content.slice(cursor, at), renderComponent(component));
    cursor = Math.max(cursor, at);
  }
  parts.push(content.slice(cursor));
  return el(
    'div',
    { className: 'text' },
    parts.filter((part) => part !== ''),
  );
}

// Only cards are drawn here. The API also sends other kinds, such as carousels.
function renderComponent(component) {
  if (component.kind !== 'card') return null;
  return el(
    'div',
    { className: 'card' },
    component.title && el('h4', { textContent: component.title }),
    component.fields?.length > 0 &&
      el(
        'dl',
        {},
        component.fields.map(({ label, value }) => [
          el('dt', { textContent: label }),
          el('dd', { textContent: value }),
        ]),
      ),
    component.paragraphs?.map((text) => el('p', { textContent: text })),
    component.listItems?.length > 0 &&
      el(
        'ul',
        {},
        component.listItems.map((text) => el('li', { textContent: text })),
      ),
    component.link &&
      el('a', {
        href: component.link.href,
        textContent: component.link.text,
        target: '_blank',
        rel: 'noopener',
      }),
  );
}

function renderAttachment(attachment) {
  if (!attachment.type?.startsWith('audio/')) {
    return el(
      'div',
      { className: 'attachment' },
      el('a', { href: attachment.url, textContent: attachment.name, target: '_blank', rel: 'noopener' }),
    );
  }
  // transcriptStatus is only present where Lorikeet has turned transcript statuses on.
  const transcript =
    attachment.transcript ? el('blockquote', { textContent: attachment.transcript })
    : attachment.transcriptStatus === 'pending' ?
      el('div', { className: 'muted', textContent: 'Transcribing…' })
    : attachment.transcriptStatus === 'unavailable' ?
      el('div', { className: 'muted', textContent: 'No transcript for this voice note.' })
    : null;
  return el(
    'div',
    { className: 'attachment' },
    el('audio', { controls: true, src: attachment.url }),
    transcript,
  );
}

function renderQuickReplies(message) {
  if (!message.quickReplies?.length) return null;
  return el(
    'div',
    { className: 'quick-replies' },
    message.quickReplies.map((reply) =>
      el('button', {
        textContent: reply.label,
        onclick: () => sendMessage(reply.payload ?? reply.label, { quickReplyOf: message.id }),
      }),
    ),
  );
}

async function sendMessage(text, { files = [], quickReplyOf } = {}) {
  if (!chat.conversationId || chat.sending) return;
  chat.sending = true;
  $('send').disabled = true;
  try {
    await api('/api/chat/message', {
      conversationId: chat.conversationId,
      message: text,
      attachments: await Promise.all(files.map(toBase64)),
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      quickReplyOf,
    });
    return true;
  } catch (error) {
    toast(`That message did not send. ${error.message}`);
    return false;
  } finally {
    chat.sending = false;
    $('send').disabled = false;
  }
}

function toBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, base64: String(reader.result).split(',')[1] });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function renderChosenFiles() {
  $('chosen-files').replaceChildren(...chat.files.map((file) => el('li', { textContent: file.name })));
}

$('attach').onclick = () => $('files').click();
$('files').onchange = (event) => {
  chat.files.push(...event.target.files);
  event.target.value = '';
  renderChosenFiles();
};

$('composer').onsubmit = async (event) => {
  event.preventDefault();
  const text = $('text').value.trim();
  if (!text && !chat.files.length) return;
  const files = chat.files;
  const sent = await sendMessage(text || 'Here are my documents.', { files });
  if (sent) {
    $('text').value = '';
    chat.files = [];
    renderChosenFiles();
  }
};

$('text').onkeydown = (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    $('composer').requestSubmit();
  }
};

// A voice note is an audio attachment. Lorikeet transcribes it when the agent takes the turn.
const recording = { recorder: null, chunks: [] };

$('record').onclick = async () => {
  if (recording.recorder?.state === 'recording') {
    recording.recorder.stop();
    return;
  }
  let stream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch {
    toast('Allow the microphone to record a voice note.');
    return;
  }
  const webm = MediaRecorder.isTypeSupported('audio/webm');
  const recorder = new MediaRecorder(stream, { mimeType: webm ? 'audio/webm' : 'audio/mp4' });
  recording.recorder = recorder;
  recording.chunks = [];
  recorder.ondataavailable = (event) => event.data.size && recording.chunks.push(event.data);
  recorder.onstop = async () => {
    stream.getTracks().forEach((track) => track.stop());
    $('record').textContent = 'Record voice note';
    // The API names an attachment's type from its extension. .weba is audio/webm, where .webm would be video.
    const file = new File(recording.chunks, webm ? 'voice-note.weba' : 'voice-note.m4a', {
      type: recorder.mimeType,
    });
    await sendMessage($('text').value.trim() || 'Voice note', { files: [file] });
    $('text').value = '';
  };
  recorder.start();
  $('record').textContent = 'Stop and send';
};

// ---------- Voice ----------

const VOICE_WIDGET_SRC = 'https://resources.lorikeetcx.ai/voice-widget.js';

const voice = { widget: null, unsubscribe: null };

const CALL_ERRORS = {
  not_available: 'Voice is not available for this Voice Widget key.',
  microphone_denied: 'Allow the microphone to talk to the assistant.',
  microphone_system_denied: "Your device's settings block the microphone.",
  failed: 'The call stopped. Start it again.',
};

// Why sendFiles() rejected, from the error's code.
const FILE_ERRORS = {
  not_ready: 'the widget has not loaded yet',
  no_active_call: 'there is no call in progress',
  not_available: 'files for calls are not turned on for this workspace',
  too_many_files: 'choose between 1 and 10 files',
  unsupported_type: 'only PDF, JPG and PNG files can be shared',
  file_too_large: 'each file must be under 10 MB, and all of them under 25 MB',
  forbidden: 'the call no longer accepts files',
  timeout: 'the call did not answer in time',
  failed: 'the upload failed, so try again',
};

function loadScript(src) {
  if (window.lorikeetVoiceWidget) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = el('script', { type: 'module', src, onload: resolve, onerror: reject });
    document.head.append(script);
  });
}

async function startVoice() {
  show('voice');
  setCallStatus('Loading the Voice Widget…');
  try {
    const [{ token }] = await Promise.all([api('/api/voice/token', {}), loadScript(VOICE_WIDGET_SRC)]);
    voice.widget = window.lorikeetVoiceWidget;
    voice.unsubscribe = voice.widget.subscribe(onVoiceEvent);
    initWidget(token);
  } catch (error) {
    setCallStatus(`Could not load voice. ${error.message ?? ''}`);
  }
}

function initWidget(token) {
  voice.widget.init({
    public_key: config.voice.publicKey,
    token, // A customer token from the server, so the call is the signed-in customer's.
    container: '#voice-widget', // Inline in the page, instead of a floating launcher.
    agentId: config.voice.agentId, // The concierge that answers.
    customisations: { title: 'Claims assistant' },
  });
}

function stopVoice() {
  if (!voice.widget) return;
  voice.widget.endCall();
  voice.unsubscribe?.();
  voice.widget.destroy();
  voice.widget = null;
  $('transcript').replaceChildren(
    el('li', { className: 'muted', textContent: 'What you and the assistant say appears here.' }),
  );
  $('call-files-status').replaceChildren();
  updateCallControls({ state: 'idle', paused: false });
}

function setCallStatus(text) {
  $('call-status').textContent = text;
}

async function onVoiceEvent(event) {
  switch (event.type) {
    case 'ready':
      updateCallControls(voice.widget.state);
      if (voice.widget.state.state === 'idle') setCallStatus('Ready. Start the call when you are.');
      break;
    case 'call_state_change':
      updateCallControls(event.state);
      break;
    case 'transcript_change':
      // The whole transcript so far, sent when a line is added or grows, so replace what is shown.
      $('transcript').replaceChildren(
        ...event.transcript.map(({ speaker, text }) =>
          el(
            'li',
            { className: speaker },
            el('span', { className: 'who', textContent: speaker === 'agent' ? 'Assistant' : 'You' }),
            ` ${text}`,
          ),
        ),
      );
      $('transcript').lastElementChild?.scrollIntoView({ block: 'end' });
      break;
    case 'files_received':
      showSharedFiles(event.files);
      break;
    case 'token_expiry': {
      // init() again with a fresh token.
      const { token } = await api('/api/voice/token', {});
      initWidget(token);
      break;
    }
  }
}

function updateCallControls({ state, paused, error }) {
  const inCall = ['starting', 'connecting', 'active'].includes(state);
  $('call-start').disabled = !voice.widget || inCall;
  $('call-pause').disabled = state !== 'active';
  $('call-share').disabled = state !== 'active';
  $('call-end').disabled = !inCall;
  // The widget reports paused, so the label follows the call rather than the click.
  $('call-pause').textContent = paused ? 'Resume' : 'Pause';
  if (!voice.widget) return;
  const status = {
    idle: 'Not in a call.',
    starting: 'Starting…',
    connecting: 'Connecting…',
    active: paused ? 'Paused. The assistant waits until you resume.' : 'In a call.',
    error: CALL_ERRORS[error] ?? CALL_ERRORS.failed,
  }[state];
  if (status) setCallStatus(status);
}

function showSharedFiles(files) {
  $('call-files-status').replaceChildren(
    el('strong', { textContent: 'Shared with the call: ' }),
    files.map(({ name }) => name).join(', '),
    el('p', { textContent: 'The assistant reads them and talks you through them when you stop speaking.' }),
  );
}

$('call-start').onclick = () => voice.widget?.startCall();
$('call-end').onclick = () => voice.widget?.endCall();
$('call-pause').onclick = () => (voice.widget?.state.paused ? voice.widget.resume() : voice.widget?.pause());
$('call-share').onclick = () => $('call-files').click();
$('call-files').onchange = async (event) => {
  const files = [...event.target.files];
  event.target.value = '';
  if (!files.length || !voice.widget) return;
  $('call-files-status').textContent = 'Sharing with the call…';
  try {
    // Resolves once the files are on the call's conversation. files_received follows too.
    showSharedFiles(await voice.widget.sendFiles(files));
  } catch (error) {
    $('call-files-status').textContent = `Could not share the files: ${
      FILE_ERRORS[error.code] ?? error.message
    }.`;
  }
};

init();
