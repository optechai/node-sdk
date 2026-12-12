// An in-memory stand-in for the parts of the Node SDK that sync uses, with drafts and live versions.
import { randomUUID } from 'node:crypto';

function versioned(liveAtCreate) {
  const rows = new Map();
  const view = (r) => ({
    ...(r.draft ?? r.live),
    id: r.id,
    liveVersion: r.live ? r.v : null,
    draftVersion: r.draft ? r.v + 1 : null,
  });
  return {
    rows,
    list() {
      return (async function* () {
        for (const r of rows.values()) yield view(r);
      })();
    },
    async get(id, { version } = {}) {
      const r = rows.get(id);
      if (!r) throw Object.assign(new Error('not found'), { statusCode: 404 });
      if (version === 'live')
        return { ...r.live, id, liveVersion: r.v, draftVersion: r.draft ? r.v + 1 : null };
      return view(r);
    },
    async create(body) {
      const id = randomUUID();
      rows.set(
        id,
        liveAtCreate ? { id, live: body, draft: null, v: 1 } : { id, live: null, draft: body, v: 0 },
      );
      return view(rows.get(id));
    },
    async update(id, body) {
      const r = rows.get(id);
      r.draft = { ...(r.draft ?? r.live), ...body };
      return view(r);
    },
    async publish(id) {
      const r = rows.get(id);
      if (!r.draft) throw Object.assign(new Error('no draft'), { statusCode: 409 });
      r.live = r.draft;
      r.draft = null;
      r.v += 1;
      return view(r);
    },
  };
}

export function fakeClient({ brands = [{ id: 'b1', name: 'Acme' }], authConfigs = [] } = {}) {
  const apis = new Map();
  const concierges = versioned(false);
  const skills = versioned(false);
  const tools = versioned(true);
  const guardrails = versioned(true);
  const calls = [];
  const wrap = (name, store) =>
    new Proxy(store, {
      get(t, p) {
        if (typeof t[p] !== 'function') return t[p];
        return (...a) => {
          if (!['list', 'get'].includes(p)) calls.push(`${name}.${p}`);
          return t[p](...a);
        };
      },
    });
  const listOf = (xs) =>
    (async function* () {
      yield* xs;
    })();
  const client = {
    calls,
    brands: { list: () => listOf(brands) },
    authConfigs: { list: () => listOf(authConfigs) },
    outcomes: { list: () => listOf([]) },
    concierges: wrap('concierges', {
      ...concierges,
      async create(b) {
        return concierges.create({ skillIds: [], guardrailIds: [], ...b });
      },
      async get(id, o) {
        const c = await concierges.get(id, o);
        const bound = [...guardrails.rows.values()]
          .filter((g) => (g.draft ?? g.live).conciergeIds.includes(id))
          .map((g) => g.id);
        return { ...c, guardrailIds: bound };
      },
    }),
    skills: wrap('skills', {
      ...skills,
      async get(id, o) {
        return { toolIds: [], ...(await skills.get(id, o)) };
      },
    }),
    tools: wrap('tools', {
      ...tools,
      list: () => listOf([...tools.rows.values()].map((r) => ({ id: r.id, name: r.live.name, type: 'API' }))),
    }),
    guardrails: wrap('guardrails', {
      ...guardrails,
      async create(b) {
        const g = await guardrails.create({ priority: 0, ...b });
        // Binding a guardrail opens a draft on each concierge it names, as the server does.
        for (const id of b.conciergeIds) await concierges.update(id, {});
        return g;
      },
      async update(id, b) {
        const g = await guardrails.update(id, b);
        for (const c of b.conciergeIds ?? []) await concierges.update(c, {});
        return g;
      },
    }),
    apis: wrap('apis', {
      list: () => listOf([...apis.values()]),
      async get(id) {
        return apis.get(id);
      },
      async create(b) {
        const a = { id: randomUUID(), requestBodyTemplate: null, authConfigId: null, ...b };
        apis.set(a.id, a);
        return a;
      },
      async update(id, b) {
        Object.assign(apis.get(id), b);
        return apis.get(id);
      },
    }),
  };
  return client;
}
