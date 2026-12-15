// pull and push between a project folder and a Lorikeet workspace.
// Identity is the name. Nothing about Lorikeet IDs is written to the repo.
import path from 'node:path';
import { promises as fs } from 'node:fs';
import {
  readProject,
  skillMentions,
  atMentions,
  stringify,
  slug,
  FOLDERS,
  CONCIERGE_FILE,
  isConciergeFile,
} from './format.mjs';
import { fromOperation, allowsHost } from './openapi.mjs';
import {
  loadKnowledge,
  readKnowledge,
  articleWant,
  articleHave,
  articleChanges,
  checkFolder,
  folderResolver,
  articleBody,
  pullKnowledge,
} from './knowledge.mjs';

const KINDS = ['tool', 'skill', 'concierge', 'guardrail', 'messageCheck'];
const LABEL = {
  concierge: 'Concierge',
  skill: 'Skill',
  tool: 'Tool',
  guardrail: 'Guardrail',
  messageCheck: 'Message check',
  article: 'Article',
};
const MESSAGE_TYPE = { guardrail: 'BOT_RESPONSE', messageCheck: 'CUSTOMER' };

const all = async (page) => {
  const out = [];
  for await (const item of await page) out.push(item);
  return out;
};
export const errText = (e) =>
  [e?.statusCode, e?.body?.detail ?? e?.body?.title ?? e?.body?.message ?? e?.message ?? String(e)]
    .filter(Boolean)
    .join(' ');
const text = (s) =>
  String(s ?? '')
    .replace(/\r\n/g, '\n')
    .trim();
const key = (s) => String(s).toLowerCase();

/** Stable JSON for comparison: sorted keys, no undefined or null. */
export function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(',')}]`;
  if (v && typeof v === 'object') {
    return `{${Object.keys(v)
      .filter((k) => v[k] !== undefined && v[k] !== null)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${canon(v[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(v);
}
const same = (a, b) => canon(a) === canon(b);

// Defaults the API returns but a file leaves out, so they never show as a change.
const normAction = (a) => ({
  ...a,
  runsAfterEscalation: a.runsAfterEscalation || undefined,
  addActions: a.addActions?.map((x) => ({ ...x, silent: x.silent || undefined })),
});
const normSchema = (s) => ({ ...s, required: [...(s?.required ?? [])].sort() });
const sameSet = (a, b) => same([...new Set(a)].sort(), [...new Set(b)].sort());

/**
 * Reads everything sync manages from the workspace, at its draft when there is one, else live.
 * With `knowledge`, also the knowledge articles that sync manages and the folders.
 */
export async function loadRemote(client, { knowledge = false } = {}) {
  const [brands, conciergeList, skillList, toolList, guardrailList, authConfigs] = await Promise.all([
    all(client.brands.list()),
    all(client.concierges.list()),
    all(client.skills.list()),
    all(client.tools.list()),
    all(client.guardrails.list()),
    all(client.authConfigs.list()),
  ]);
  const outcomes = await all(client.outcomes.list()).catch(() => []);
  const concierges = await Promise.all(
    conciergeList.filter((c) => !c.archivedAt).map((c) => client.concierges.get(c.id)),
  );
  const skills = await Promise.all(
    skillList.filter((s) => !s.archivedAt).map((s) => client.skills.get(s.id)),
  );
  const tools = await Promise.all(
    toolList.map(async (t) => {
      if (t.type !== 'API') return { ...t, appOnly: true };
      const tool = await client.tools.get(t.id);
      return { ...tool, api: await client.apis.get(tool.apiId) };
    }),
  );
  const guardrails = await Promise.all(guardrailList.map((g) => client.guardrails.get(g.id)));
  return {
    brands,
    concierges,
    skills,
    tools,
    guardrails,
    authConfigs,
    outcomes,
    ...(knowledge && { knowledge: await loadKnowledge(client) }),
  };
}

function index(remote) {
  const by = (list) => {
    const m = new Map();
    for (const x of list) {
      const k = key(x.name);
      m.set(k, m.has(k) ? 'DUPLICATE' : x);
    }
    return m;
  };
  return {
    concierge: by(remote.concierges),
    skill: by(remote.skills),
    tool: by(remote.tools),
    guardrail: by(remote.guardrails.filter((g) => g.messageType === 'BOT_RESPONSE')),
    messageCheck: by(remote.guardrails.filter((g) => g.messageType === 'CUSTOMER')),
  };
}

// ---------- local files to the shape the API takes ----------

function conciergeSkills(o) {
  return [...new Set([...skillMentions(o.body).map((m) => m.name), ...(o.data.skills ?? [])])];
}

async function toolSpec(o, ctx, remoteTool) {
  const d = o.data;
  let api;
  let inputSchema;
  let summary = '';
  let secured = false;
  if (d.operation) {
    const r = await fromOperation(d.operation, ctx.root);
    ({ api, inputSchema, summary, secured } = r);
  } else if (d.method && d.url) {
    api = {
      type: 'REST',
      baseUrl: String(d.url).replace(/\/+$/, ''),
      endpoint: d.path ?? '/',
      method: String(d.method).toUpperCase(),
    };
    if (d.body !== undefined) api.requestBodyTemplate = d.body;
    const props = pathInputs(api.endpoint, d.inputs ?? {});
    inputSchema = { type: 'object', properties: props, required: d.required ?? Object.keys(props) };
  } else {
    throw new Error('a tool needs operation (openapi.yaml#operationId), or method, url and path');
  }
  const host = new URL(api.baseUrl).host;
  let authConfigId = null;
  if (d.auth === 'none') authConfigId = null;
  else if (d.auth) authConfigId = String(d.auth);
  else {
    const matches = ctx.remote.authConfigs.filter((a) => allowsHost(a, host));
    if (matches.length === 1) authConfigId = matches[0].id;
    else if (matches.length > 1) {
      const kept = matches.find((a) => a.id === remoteTool?.api?.authConfigId);
      if (!kept)
        throw new Error(
          `${matches.length} auth configs allow ${host}; add auth: <auth config ID> to pick one`,
        );
      authConfigId = kept.id;
    } else if (secured) {
      throw new Error(
        `the operation needs auth, and no auth config in Lorikeet allows ${host}; add one in the app`,
      );
    }
  }
  if (authConfigId) api.authConfigId = authConfigId;
  const writes = d.writes ?? api.method !== 'GET';
  return {
    api,
    tool: {
      name: o.name,
      description: text(o.body) || text(summary),
      operation: writes ? 'WRITE' : 'READ',
      inputSchema: normSchema(inputSchema),
      outputs: Object.entries(d.outputs ?? {}).map(([k, jsonPath]) => ({ key: k, jsonPath })),
    },
  };
}

// A {name} in the path takes the input of that name, so a file needs no inputLocation for it.
const pathParams = (endpoint) => new Set([...String(endpoint).matchAll(/\{([^}]+)\}/g)].map((m) => m[1]));
function pathInputs(endpoint, inputs) {
  const params = pathParams(endpoint);
  return Object.fromEntries(
    Object.entries(inputs).map(([k, v]) =>
      params.has(k) && v && typeof v === 'object' && !v.inputLocation ?
        [k, { ...v, inputLocation: 'path', pathParameter: k }]
      : [k, v],
    ),
  );
}
/** The reverse, for pull: leaves out what pathInputs would add. */
function filePathInputs(endpoint, inputs) {
  const params = pathParams(endpoint);
  return Object.fromEntries(
    Object.entries(inputs).map(([k, v]) => {
      if (!params.has(k) || v?.inputLocation !== 'path' || v.pathParameter !== k) return [k, v];
      const { inputLocation: _l, pathParameter: _p, ...rest } = v;
      return [k, rest];
    }),
  );
}

const ACTIONS = ['escalate', 'steer', 'alert', 'run-workflow', 'add-escalation'];

function guardrailSpec(o, kind, conciergeIds) {
  const d = o.data;
  const detection =
    d.phrases ?
      { type: 'STRING_MATCH', phrases: d.phrases.map(String) }
    : { type: 'LLM_PROMPT', prompt: text(o.body) };
  if (detection.type === 'LLM_PROMPT' && !detection.prompt)
    throw new Error('write what to look for in the body, or list phrases');
  const a = String(d.action ?? 'escalate').toLowerCase();
  let action;
  if (a === 'escalate') action = { type: 'ESCALATE' };
  else if (a === 'steer') {
    if (!d.steer) throw new Error('action: steer needs steer: what the concierge must do instead');
    action = { type: 'STEER', steeringPrompt: String(d.steer) };
  } else if (a === 'alert') {
    action = { type: 'ALERT', slackChannelId: d.slack ?? null, tags: (d.tags ?? []).map(String) };
    if (kind === 'messageCheck') action.runsAfterEscalation = Boolean(d['after-escalation']);
  } else if (a === 'run-workflow') {
    if (!d.workflow) throw new Error('action: run-workflow needs workflow: <workflow ID>');
    action = { type: 'RUN_WORKFLOW', workflowId: String(d.workflow) };
  } else if (a === 'add-escalation')
    action = { type: 'ADD_ACTION', addActions: [{ type: 'ESCALATE', silent: Boolean(d.silent) }] };
  else throw new Error(`action must be one of ${ACTIONS.join(', ')}`);
  const spec = {
    name: o.name,
    status: d.active === false ? 'INACTIVE' : 'ACTIVE',
    messageType: MESSAGE_TYPE[kind],
    trigger: d['first-message-only'] ? 'FIRST_MESSAGE' : 'ALL_MESSAGES',
    detection,
    action,
    conciergeIds,
  };
  if (d.priority !== undefined) spec.priority = Number(d.priority);
  return spec;
}

const pickGuardrail = (g, priority) => ({
  name: g.name,
  status: g.status,
  messageType: g.messageType,
  trigger: g.trigger,
  detection: g.detection,
  action: normAction(g.action),
  conciergeIds: [...g.conciergeIds].sort(),
  ...(priority !== undefined && { priority: g.priority }),
});

// ---------- plan ----------

/**
 * Compares the project folder with the workspace. Writes nothing.
 * Each step: { kind, name, file, action, detail, apply? }, where action is
 * create | update | publish | unchanged | blocked | error | warning.
 */
export async function plan({ dir, remote, force = false, root = process.cwd(), renamedFrom = new Map() }) {
  const { objects, errors } = await readProject(dir);
  const steps = errors.map((e) => ({
    kind: 'file',
    name: e.file,
    file: e.file,
    action: 'error',
    detail: e.message,
  }));
  const idx = index(remote);
  const ctx = { dir, root, remote };
  const local = Object.fromEntries(KINDS.map((k) => [k, objects.filter((o) => o.kind === k)]));
  const localSkill = new Set(local.skill.map((o) => key(o.name)));
  const localTool = new Set(local.tool.map((o) => key(o.name)));
  const skillName = new Map(remote.skills.map((s) => [s.id, s.name]));
  const conciergeName = new Map(remote.concierges.map((c) => [c.id, c.name]));
  const known = new Set([
    ...localTool,
    ...remote.tools.map((t) => key(t.name)),
    ...remote.outcomes.map((x) => key(x.name)),
  ]);

  for (const kind of KINDS) {
    for (const o of local[kind]) {
      const step = { kind, name: o.name, file: o.file, action: 'unchanged', detail: '' };
      steps.push(step);
      let r = idx[kind].get(key(o.name));
      // A file renamed in git since the last deploy renames the object, so it keeps its ID and history.
      const oldName = renamedFrom.get(o.file);
      if (!r && oldName && key(oldName) !== key(o.name)) {
        const old = idx[kind].get(key(oldName));
        if (old && old !== 'DUPLICATE') {
          r = old;
          step.renamedFrom = old.name;
        }
      }
      if (r === 'DUPLICATE') {
        Object.assign(step, {
          action: 'error',
          detail: `more than one ${LABEL[kind].toLowerCase()} in Lorikeet is named "${o.name}"`,
        });
        continue;
      }
      try {
        let want;
        let have;
        if (kind === 'skill' || kind === 'concierge') {
          if (!o.data.description && !r) throw new Error('add description: in the front matter');
          want = { description: text(o.data.description ?? r?.description), instructions: text(o.body) };
          have = r && { description: text(r.description), instructions: text(r.instructions) };
        }
        if (kind === 'concierge') {
          const skills = conciergeSkills(o);
          const remoteSkillNames = new Set(remote.skills.map((s) => key(s.name)));
          for (const m of skillMentions(o.body)) {
            const ok = localSkill.has(key(m.name)) || remoteSkillNames.has(key(m.name));
            if (!ok && m.bracketed) throw new Error(`/(${m.name}) is not a skill in the repo or in Lorikeet`);
          }
          want.skills = skills
            .filter((n) => localSkill.has(key(n)) || remoteSkillNames.has(key(n)))
            .map(key)
            .sort();
          have = have && { ...have, skills: r.skillIds.map((id) => key(skillName.get(id) ?? id)).sort() };
          if (o.data.brand) {
            const b = remote.brands.find((x) => key(x.name) === key(o.data.brand));
            if (!b) throw new Error(`brand "${o.data.brand}" is not in Lorikeet`);
            step.brandId = b.id;
          } else if (!r && remote.brands.length > 1)
            throw new Error('this workspace has several brands; add brand: <brand name>');
          const unknown = [...new Set(atMentions(o.body).filter((n) => !known.has(key(n))))];
          if (unknown.length) {
            steps.push({
              kind,
              name: o.name,
              file: o.file,
              action: 'warning',
              detail: `not a tool or outcome, so probably a variable: ${unknown
                .map((n) => `@${n}`)
                .join(', ')}`,
            });
          }
        }
        if (kind === 'tool') {
          if (!/^[A-Za-z0-9_-]{1,64}$/.test(o.name))
            throw new Error('a tool name is 1 to 64 letters, digits, _ or -');
          if (r?.appOnly)
            throw new Error(
              'a tool with this name is a code, integration or other app-only tool; rename the file',
            );
          const spec = await toolSpec(o, ctx, r);
          step.spec = spec;
          want = spec;
          if (r) {
            have = {
              api: {
                type: r.api.type,
                baseUrl: r.api.baseUrl,
                endpoint: r.api.endpoint,
                method: r.api.method,
                requestBodyTemplate: r.api.requestBodyTemplate ?? undefined,
                authConfigId: r.api.authConfigId ?? undefined,
              },
              tool: {
                name: r.name,
                description: text(r.description),
                operation: r.operation,
                inputSchema: normSchema(r.inputSchema),
                outputs: r.outputs.map(({ key: k, jsonPath }) => ({ key: k, jsonPath })),
              },
            };
            const { baseUrl: _a, ...wantReq } = want.api;
            const { baseUrl: _b, ...haveReq } = have.api;
            if (!same(wantReq, haveReq)) {
              throw new Error(
                "the request changed (path, method, body or auth), and Lorikeet can't change the request of a tool that exists. Give the file a new name to make a new tool, or change it in the app",
              );
            }
          }
        }
        if (kind === 'guardrail' || kind === 'messageCheck') {
          const repoConcierges = local.concierge.map((c) => key(c.name));
          const listed = o.data.concierges ? o.data.concierges.map(key) : repoConcierges;
          for (const n of listed) {
            if (!repoConcierges.includes(n) && !remote.concierges.some((c) => key(c.name) === n))
              throw new Error(`concierge "${n}" is not in the repo or in Lorikeet`);
          }
          // Keep bindings to concierges that the repo does not manage.
          const kept = (r?.conciergeIds ?? []).filter(
            (id) => !repoConcierges.includes(key(conciergeName.get(id) ?? '')),
          );
          step.conciergeNames = listed;
          step.keptConciergeIds = kept;
          want = guardrailSpec(
            o,
            kind,
            [...kept.map((id) => key(conciergeName.get(id) ?? id)), ...listed].sort(),
          );
          have =
            r &&
            pickGuardrail(
              { ...r, conciergeIds: r.conciergeIds.map((id) => key(conciergeName.get(id) ?? id)) },
              want.priority,
            );
          step.spec = want;
          want = { ...want, action: normAction(want.action) };
        }
        step.object = o;
        step.remote = r;
        step.want = want;
        if (!r) step.action = 'create';
        else if (step.renamedFrom && r.draftVersion != null && !force) {
          Object.assign(step, {
            action: 'blocked',
            detail: `renamed from "${step.renamedFrom}", but someone has an open draft of it in the app; publish or discard it first`,
          });
        } else if (step.renamedFrom) {
          step.action = 'update';
          step.detail = [`renamed from "${step.renamedFrom}"`, describeChange(have, want)]
            .filter(Boolean)
            .join(', ');
        } else if (same(want, have)) step.action = r.draftVersion != null ? 'publish' : 'unchanged';
        else if (r.draftVersion != null && !force) {
          Object.assign(step, {
            action: 'blocked',
            detail:
              'someone has an open draft of this in the app; publish or discard it there, then push again',
          });
        } else {
          step.action = 'update';
          step.detail = describeChange(have, want);
        }
      } catch (e) {
        Object.assign(step, { action: 'error', detail: e.message });
      }
    }
  }
  if (remote.knowledge) steps.push(...(await planArticles({ dir, remote, renamedFrom })));
  return steps;
}

// Articles are live as soon as they are saved, so they have no drafts to block on.
async function planArticles({ dir, remote, renamedFrom }) {
  const { objects, errors } = await readKnowledge(dir);
  const steps = errors.map((e) => ({
    kind: 'file',
    name: e.file,
    file: e.file,
    action: 'error',
    detail: e.message,
  }));
  const { articles, folders, otherTitles } = remote.knowledge;
  const byTitle = new Map();
  for (const a of articles) byTitle.set(key(a.title), byTitle.has(key(a.title)) ? 'DUPLICATE' : a);
  for (const o of objects) {
    const step = { kind: 'article', name: o.name, file: o.file, action: 'unchanged', detail: '' };
    steps.push(step);
    try {
      let r = byTitle.get(key(o.name));
      // A file whose title changed in a commit since the last deploy renames the article.
      const oldName = renamedFrom.get(o.file);
      if (!r && oldName && key(oldName) !== key(o.name)) {
        const old = byTitle.get(key(oldName));
        if (old && old !== 'DUPLICATE') {
          r = old;
          step.renamedFrom = old.title;
        }
      }
      if (r === 'DUPLICATE') throw new Error(`more than one article in Lorikeet is titled "${o.name}"`);
      if (!r && otherTitles.has(key(o.name)))
        throw new Error('a scraped or integration article has this title; give the file another title');
      checkFolder(o.folderPath, folders);
      const want = articleWant(o);
      Object.assign(step, { object: o, remote: r, want });
      if (!r) {
        step.action = 'create';
        continue;
      }
      step.changed = articleChanges(articleHave(r), want, same);
      if (step.changed.length || step.renamedFrom) {
        step.action = 'update';
        step.detail = [step.renamedFrom && `renamed from "${step.renamedFrom}"`, step.changed.join(', ')]
          .filter(Boolean)
          .join(', ');
      }
    } catch (e) {
      Object.assign(step, { action: 'error', detail: e.message });
    }
  }
  return steps;
}

function describeChange(have, want) {
  const parts = [];
  for (const k of Object.keys(want)) {
    if (k === 'instructions') {
      const a = text(have[k]).split('\n');
      const b = text(want[k]).split('\n');
      const count = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
      const ca = count(a);
      const cb = count(b);
      let added = 0;
      let removed = 0;
      for (const [x, n] of cb) added += Math.max(0, n - (ca.get(x) ?? 0));
      for (const [x, n] of ca) removed += Math.max(0, n - (cb.get(x) ?? 0));
      if (added || removed) parts.push(`instructions +${added} -${removed} lines`);
    } else if (!same(have?.[k], want[k])) parts.push(k);
  }
  return parts.join(', ');
}

// ---------- push ----------

/** Applies a plan: creates and updates drafts, then publishes. Concierges publish last. */
export async function push({ client, dir, steps, remote, note, dryRun = false, log = () => {} }) {
  if (dryRun || steps.some((s) => s.action === 'error')) return steps;
  const ids = {
    skill: new Map(remote.skills.map((s) => [key(s.name), s.id])),
    concierge: new Map(remote.concierges.map((c) => [key(c.name), c.id])),
  };
  const run = async (s, fn) => {
    try {
      await fn();
      s.done = true;
    } catch (e) {
      s.action = 'error';
      s.detail = `${s.detail ? `${s.detail}; ` : ''}${errText(e)}`;
    }
    log(s);
  };
  for (const s of steps) {
    if (s.renamedFrom && ids[s.kind]) ids[s.kind].set(key(s.name), s.remote.id);
  }
  const touched = new Set();
  const live = (s) => ['create', 'update', 'publish'].includes(s.action);

  for (const s of steps.filter((x) => x.kind === 'tool' && live(x))) {
    await run(s, async () => {
      const { api, tool } = s.spec;
      if (s.action === 'create') {
        const created = await client.apis.create(api);
        await client.tools.create({ type: 'API', apiId: created.id, ...tool });
        return;
      }
      if (s.action === 'update') {
        if (s.remote.api.baseUrl !== api.baseUrl)
          await client.apis.update(s.remote.apiId, { baseUrl: api.baseUrl });
        const { name: _n, ...fields } = tool;
        await client.tools.update(s.remote.id, s.renamedFrom ? tool : fields);
      }
      await client.tools.publish(s.remote.id, { note });
    });
  }

  const articleSteps = steps.filter((x) => x.kind === 'article' && live(x));
  if (articleSteps.length) {
    const ensureFolder = folderResolver(client, remote.knowledge.folders);
    for (const s of articleSteps) {
      await run(s, async () => {
        const body = await articleBody({ step: s, ensureFolder, note });
        if (s.action === 'create') await client.knowledge.articles.create(body);
        else await client.knowledge.articles.update(s.remote.id, body);
      });
    }
  }

  for (const s of steps.filter((x) => x.kind === 'skill' && live(x))) {
    await run(s, async () => {
      let id = s.remote?.id;
      if (s.action === 'create') id = (await client.skills.create({ name: s.name, ...s.want })).id;
      else if (s.action === 'update')
        await client.skills.update(id, { ...(s.renamedFrom && { name: s.name }), ...s.want });
      await client.skills.publish(id, { note });
      ids.skill.set(key(s.name), id);
    });
  }

  // A concierge whose skill failed in this run is not changed, so it never goes live without it.
  const failedSkills = new Set(
    steps.filter((x) => x.kind === 'skill' && x.action === 'error').map((x) => key(x.name)),
  );
  for (const s of steps.filter((x) => x.kind === 'concierge' && live(x))) {
    await run(s, async () => {
      const failed = s.want.skills.filter((n) => failedSkills.has(n) || !ids.skill.has(n));
      if (failed.length) throw new Error(`not changed, because the skill ${failed.join(', ')} failed`);
      const skillIds = s.want.skills.map((n) => ids.skill.get(n));
      const body = {
        ...(s.renamedFrom && { name: s.name }),
        description: s.want.description,
        instructions: s.want.instructions,
        skillIds,
      };
      if (s.action === 'create') {
        const c = await client.concierges.create({
          name: s.name,
          ...(s.brandId && { brandId: s.brandId }),
          ...body,
        });
        ids.concierge.set(key(s.name), c.id);
      } else if (s.action === 'update') await client.concierges.update(s.remote.id, body);
      touched.add(key(s.name));
    });
  }

  const blocked = new Set(
    steps.filter((x) => x.kind === 'concierge' && x.action === 'blocked').map((x) => key(x.name)),
  );
  // A concierge that failed in this run keeps the bindings it had, and gets no new ones.
  const failedConcierges = new Set(
    steps.filter((x) => x.kind === 'concierge' && x.action === 'error').map((x) => key(x.name)),
  );
  for (const s of steps.filter((x) => (x.kind === 'guardrail' || x.kind === 'messageCheck') && live(x))) {
    await run(s, async () => {
      const wasBound = new Set(s.remote?.conciergeIds ?? []);
      const conciergeIds = [
        ...s.keptConciergeIds,
        ...s.conciergeNames
          .map((n) => {
            const id = ids.concierge.get(n);
            return failedConcierges.has(n) && !wasBound.has(id) ? undefined : id;
          })
          .filter(Boolean),
      ];
      const body = { ...s.spec, conciergeIds };
      if (s.action === 'create') await client.guardrails.create(body);
      else {
        if (s.action === 'update') await client.guardrails.update(s.remote.id, body);
        await client.guardrails.publish(s.remote.id, { note });
      }
      for (const n of s.conciergeNames) if (!blocked.has(n) && !failedConcierges.has(n)) touched.add(n);
    });
  }

  // Binding a guardrail changes each concierge's draft, so publish concierges after guardrails.
  for (const s of steps.filter(
    (x) => x.kind === 'concierge' && x.action !== 'blocked' && x.action !== 'error',
  )) {
    const n = key(s.name);
    if (!touched.has(n) && s.action !== 'publish') continue;
    const id = ids.concierge.get(n);
    try {
      const c = await client.concierges.get(id);
      if (c.draftVersion != null) {
        await client.concierges.publish(id, { note });
        if (s.action === 'unchanged') s.action = 'publish';
      }
    } catch (e) {
      s.action = 'error';
      s.detail = errText(e);
    }
    log(s);
  }
  return steps;
}

// ---------- pull ----------

function guardrailData(g, conciergeName, repoConcierges) {
  const d = {};
  const a = g.action;
  if (a.type === 'STEER') Object.assign(d, { action: 'steer', steer: a.steeringPrompt });
  else if (a.type === 'ALERT') {
    Object.assign(d, {
      action: 'alert',
      slack: a.slackChannelId ?? undefined,
      tags: a.tags?.length ? a.tags : undefined,
    });
    if (a.runsAfterEscalation) d['after-escalation'] = true;
  } else if (a.type === 'RUN_WORKFLOW') Object.assign(d, { action: 'run-workflow', workflow: a.workflowId });
  else if (a.type === 'ADD_ACTION')
    Object.assign(d, { action: 'add-escalation', silent: a.addActions?.[0]?.silent || undefined });
  if (g.detection.type === 'STRING_MATCH') d.phrases = g.detection.phrases;
  if (g.trigger === 'FIRST_MESSAGE') d['first-message-only'] = true;
  if (g.status === 'INACTIVE') d.active = false;
  const names = g.conciergeIds.map((id) => conciergeName.get(id)).filter(Boolean);
  if (!sameSet(names.map(key), repoConcierges.map(key))) d.concierges = names;
  return { data: d, body: g.detection.type === 'LLM_PROMPT' ? g.detection.prompt : '' };
}

// Front matter keys that pull writes. Pull sets each of them from Lorikeet, so a value removed
// in the app is removed from the file too. It keeps any other key, such as a tool's operation.
const GUARDRAIL_KEYS = [
  'name',
  'action',
  'steer',
  'slack',
  'tags',
  'after-escalation',
  'workflow',
  'silent',
  'phrases',
  'first-message-only',
  'active',
  'concierges',
  'priority',
];
const MANAGED = {
  concierge: ['name', 'description', 'brand', 'skills'],
  skill: ['name', 'description'],
  tool: ['name', 'method', 'url', 'path', 'body', 'inputs', 'required', 'outputs', 'writes', 'auth'],
  openapiTool: ['name', 'outputs', 'writes'],
  guardrail: GUARDRAIL_KEYS,
  messageCheck: GUARDRAIL_KEYS,
};

/**
 * Writes the live version of each object in the workspace to the project folder.
 * Skips objects that were never published, and deletes no file: it lists files with
 * no object in Lorikeet instead.
 */
export async function pull({ client, dir, remote, log = () => {} }) {
  const liveOf = async (getter, x) => {
    if (x.liveVersion == null) return null;
    return x.draftVersion != null ? getter(x.id, { version: 'live' }) : x;
  };
  const skipped = [
    ...remote.concierges.filter((c) => c.liveVersion == null).map((c) => ['concierge', c.name]),
    ...remote.skills.filter((x) => x.liveVersion == null).map((x) => ['skill', x.name]),
  ];
  const present = (xs) => xs.filter(Boolean);
  const concierges = present(
    await Promise.all(remote.concierges.map((c) => liveOf((...a) => client.concierges.get(...a), c))),
  );
  const skills = present(
    await Promise.all(remote.skills.map((x) => liveOf((...a) => client.skills.get(...a), x))),
  );
  const tools = present(
    await Promise.all(
      remote.tools
        .filter((t) => !t.appOnly)
        .map(async (t) => {
          const live = await liveOf((...a) => client.tools.get(...a), t);
          return live && { ...live, api: t.api };
        }),
    ),
  );
  const guardrails = present(
    await Promise.all(remote.guardrails.map((g) => liveOf((...a) => client.guardrails.get(...a), g))),
  );
  const skillName = new Map(remote.skills.map((s) => [s.id, s.name]));
  const conciergeName = new Map(remote.concierges.map((c) => [c.id, c.name]));
  const brandName = new Map(remote.brands.map((b) => [b.id, b.name]));

  const { objects } = await readProject(dir);
  const existing = new Map(objects.map((o) => [`${o.kind}:${key(o.name)}`, o]));
  const written = new Set();
  const changes = [];

  // The first concierge without a file gets CONCIERGE.md; any other gets <name>.md beside it.
  const taken = () => [...objects.map((o) => o.file), ...written].some((f) => isConciergeFile(f));
  const fileFor = (kind, name, claim = false) => {
    const prev = existing.get(`${kind}:${key(name)}`);
    if (prev) return prev.file;
    if (kind === 'concierge' && claim && !taken()) return CONCIERGE_FILE;
    return path.join(FOLDERS[kind], `${kind === 'tool' ? name : slug(name)}.md`);
  };
  const write = async (kind, name, data, body, managed = MANAGED[kind]) => {
    const prev = existing.get(`${kind}:${key(name)}`);
    const file = fileFor(kind, name, true);
    const stem = path.basename(file).replace(/\.mdx?$/, '');
    const kept = Object.fromEntries(Object.entries(prev?.data ?? {}).filter(([k]) => !managed.includes(k)));
    const merged = { ...(stem === name && !isConciergeFile(file) ? {} : { name }), ...kept, ...data };
    if (stem === name && !isConciergeFile(file)) delete merged.name;
    const content = stringify(merged, body);
    const abs = path.join(dir, file);
    const before = await fs.readFile(abs, 'utf8').catch(() => null);
    if (before !== content) {
      await fs.mkdir(path.dirname(abs), { recursive: true });
      await fs.writeFile(abs, content);
      changes.push({ file, action: before === null ? 'added' : 'updated' });
      log(changes.at(-1));
    }
    written.add(file);
  };

  for (const c of concierges) {
    const mentioned = new Set(skillMentions(c.instructions).map((m) => key(m.name)));
    const extra = c.skillIds.map((id) => skillName.get(id)).filter((n) => n && !mentioned.has(key(n)));
    await write(
      'concierge',
      c.name,
      {
        description: c.description,
        brand: remote.brands.length > 1 ? brandName.get(c.brandId) : undefined,
        skills: extra.length ? extra : undefined,
      },
      c.instructions,
    );
  }
  for (const s of skills) await write('skill', s.name, { description: s.description }, s.instructions);
  for (const t of tools) {
    const prev = existing.get(`tool:${key(t.name)}`);
    const writesDefault = t.api.method !== 'GET';
    const writes = t.operation === 'WRITE';
    const outputs =
      t.outputs?.length ? Object.fromEntries(t.outputs.map((x) => [x.key, x.jsonPath])) : undefined;
    if (prev?.data.operation) {
      await write(
        'tool',
        t.name,
        { outputs, writes: writes === writesDefault ? undefined : writes },
        t.description,
        MANAGED.openapiTool,
      );
      continue;
    }
    const host = new URL(t.api.baseUrl).host;
    const matches = remote.authConfigs.filter((a) => allowsHost(a, host));
    let auth;
    if (t.api.authConfigId && !(matches.length === 1 && matches[0].id === t.api.authConfigId))
      auth = t.api.authConfigId;
    if (!t.api.authConfigId && matches.length) auth = 'none';
    const props = filePathInputs(t.api.endpoint ?? '/', t.inputSchema?.properties ?? {});
    const required = t.inputSchema?.required ?? [];
    await write(
      'tool',
      t.name,
      {
        method: t.api.method,
        url: t.api.baseUrl,
        path: t.api.endpoint ?? '/',
        body: t.api.requestBodyTemplate ?? undefined,
        inputs: Object.keys(props).length ? props : undefined,
        required: sameSet(required, Object.keys(props)) ? undefined : required,
        outputs,
        writes: writes === writesDefault ? undefined : writes,
        auth,
      },
      t.description,
    );
  }
  const repoConcierges = concierges.map((c) => c.name);
  for (const g of guardrails) {
    const kind = g.messageType === 'CUSTOMER' ? 'messageCheck' : 'guardrail';
    const { data, body } = guardrailData(g, conciergeName, repoConcierges);
    // Priority is written only where the file already sets it.
    if (existing.get(`${kind}:${key(g.name)}`)?.data.priority !== undefined) data.priority = g.priority;
    await write(kind, g.name, data, body);
  }
  if (remote.knowledge) await pullKnowledge({ dir, knowledge: remote.knowledge, changes, log });
  for (const [kind, name] of skipped) {
    changes.push({ file: fileFor(kind, name), action: 'skipped', detail: 'never published in Lorikeet' });
    log(changes.at(-1));
  }
  for (const o of objects) {
    if (written.has(o.file) || skipped.some(([k, n]) => k === o.kind && key(n) === key(o.name))) continue;
    changes.push({ file: o.file, action: 'only in the repo', detail: 'not in Lorikeet; push creates it' });
    log(changes.at(-1));
  }
  return changes;
}

/** A Markdown summary of a pull, for the pull request body. */
export function pullSummary(changes) {
  const edits = changes.filter((c) => ['added', 'updated', 'moved'].includes(c.action));
  const lines = [
    edits.length ?
      `These edits were made in the Lorikeet app after the files were last deployed. Merge this pull request to keep the repository current. Until it is merged, a deploy stops on the objects it changes, so these edits are not overwritten.`
    : 'No edits were made in the Lorikeet app.',
  ];
  const row = (c) => `- \`${c.file}\`: ${c.action}${c.detail ? ` (${c.detail})` : ''}`;
  if (edits.length) lines.push('', ...edits.map(row));
  const other = changes.filter((c) => !edits.includes(c));
  if (other.length) lines.push('', 'Not changed by this pull request:', '', ...other.map(row));
  return `${lines.join('\n')}\n`;
}

// ---------- summary ----------

const ICON = {
  create: 'New',
  update: 'Changed',
  publish: 'Publish draft',
  unchanged: 'No change',
  blocked: 'Skipped',
  error: 'Error',
  warning: 'Warning',
};

/** A Markdown summary for a pull request comment or a job summary. */
export function summary(steps, { dryRun }) {
  const shown = steps.filter((s) => s.action !== 'unchanged');
  const errors = steps.filter((s) => s.action === 'error');
  const blocked = steps.filter((s) => s.action === 'blocked');
  const changes = shown.filter((s) => !['warning', 'blocked', 'error'].includes(s.action));
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const skippedNote = blocked.length ? `, ${plural(blocked.length, 'object')} skipped` : '';
  const head =
    errors.length ? `**Lorikeet: ${plural(errors.length, 'problem')} to fix${skippedNote}**`
    : changes.length ?
      `**Lorikeet: ${plural(changes.length, 'change')} ${
        dryRun ? 'will publish on merge' : 'published'
      }${skippedNote}**`
    : blocked.length ? `**Lorikeet: no changes${skippedNote}**`
    : '**Lorikeet: no changes**';
  if (!shown.length) return `${head}\n`;
  const rows = shown.map(
    (s) =>
      `| ${LABEL[s.kind] ?? 'File'} | \`${s.file}\` | ${ICON[s.action]} | ${String(s.detail || '').replace(
        /\|/g,
        '\\|',
      )} |`,
  );
  return [head, '', '| Kind | File | Result | Detail |', '| --- | --- | --- | --- |', ...rows, ''].join('\n');
}

/**
 * Stops an update that would overwrite an edit published in the app.
 * baseSteps is the plan of the same project at the last synced commit: where Lorikeet
 * already differed from those files, someone changed it in the app since.
 */
export function guardAppEdits(steps, baseSteps) {
  const changedInApp = new Set(
    baseSteps.filter((s) => s.action === 'update').map((s) => `${s.kind}:${key(s.name)}`),
  );
  for (const s of steps) {
    const was = s.renamedFrom ?? s.name;
    if (s.action === 'update' && changedInApp.has(`${s.kind}:${key(was)}`)) {
      s.action = 'blocked';
      s.detail =
        'changed in the app since the last deploy; merge the "Edits made in Lorikeet" pull request first, or push with --force';
    }
  }
  return steps;
}
