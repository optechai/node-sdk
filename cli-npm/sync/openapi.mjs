// Turns one OpenAPI 3 operation into the API and tool that Lorikeet needs.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';

const specs = new Map();

async function loadSpec(file) {
  if (!specs.has(file)) specs.set(file, YAML.parse(await fs.readFile(file, 'utf8')));
  return specs.get(file);
}

function deref(spec, node, seen = new Set()) {
  if (!node || typeof node !== 'object' || !node.$ref) return node;
  const ref = node.$ref;
  if (!ref.startsWith('#/')) throw new Error(`only local $ref is supported: ${ref}`);
  if (seen.has(ref)) throw new Error(`circular $ref: ${ref}`);
  seen.add(ref);
  const target = ref
    .slice(2)
    .split('/')
    .reduce((o, k) => o?.[k.replace(/~1/g, '/').replace(/~0/g, '~')], spec);
  if (!target) throw new Error(`$ref not found: ${ref}`);
  return deref(spec, target, seen);
}

const JSON_TYPES = new Set(['string', 'number', 'integer', 'boolean', 'array', 'object']);
const typeOf = (schema) => (JSON_TYPES.has(schema?.type) ? schema.type : 'string');

function serverUrl(spec, pathItem, op) {
  const server = op.servers?.[0] ?? pathItem.servers?.[0] ?? spec.servers?.[0];
  if (!server?.url) throw new Error('the spec has no servers entry, so there is no base URL');
  const url = server.url.replace(/\{([^}]+)\}/g, (_, v) => server.variables?.[v]?.default ?? `{${v}}`);
  if (!/^https?:\/\//.test(url)) throw new Error(`the server URL must be absolute: ${url}`);
  return url.replace(/\/+$/, '');
}

/** Walks a JSON body schema: each leaf becomes an input and a "{name}" placeholder at its pointer. */
function bodyInputs(spec, schema, pointer, prefix, required, inputs, requiredOut) {
  schema = deref(spec, schema);
  if (schema?.type === 'object' && schema.properties && pointer.split('/').length < 4) {
    const template = {};
    for (const [key, sub] of Object.entries(schema.properties)) {
      const name = prefix ? `${prefix}_${key}` : key;
      const isRequired = required && (schema.required ?? []).includes(key);
      template[key] = bodyInputs(spec, sub, `${pointer}/${key}`, name, isRequired, inputs, requiredOut);
    }
    return template;
  }
  inputs[prefix] = {
    type: typeOf(schema),
    description: schema?.description,
    inputLocation: 'body',
    jsonPointer: pointer,
  };
  if (required) requiredOut.push(prefix);
  return `{${prefix}}`;
}

/**
 * Reads `file#operationId` (file relative to baseDir, the repository root) and returns
 * { api: {type, baseUrl, endpoint, method, requestBodyTemplate?}, inputSchema, summary, host, secured }.
 */
export async function fromOperation(ref, baseDir) {
  const [rel, operationId] = String(ref).split('#');
  if (!rel || !operationId)
    throw new Error(`operation must look like openapi.yaml#operationId, not "${ref}"`);
  const spec = await loadSpec(path.resolve(baseDir, rel));
  for (const [p, rawItem] of Object.entries(spec.paths ?? {})) {
    const pathItem = deref(spec, rawItem);
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      const op = pathItem[method];
      if (op?.operationId !== operationId) continue;
      const baseUrl = serverUrl(spec, pathItem, op);
      const inputs = {};
      const required = [];
      const query = [];
      for (const raw of [...(pathItem.parameters ?? []), ...(op.parameters ?? [])]) {
        const prm = deref(spec, raw);
        if (prm.in === 'path' || (prm.in === 'query' && prm.required)) {
          inputs[prm.name] = {
            type: typeOf(deref(spec, prm.schema)),
            description: prm.description,
            inputLocation: 'path',
            pathParameter: prm.name,
          };
          required.push(prm.name);
          if (prm.in === 'query') query.push(`${prm.name}={${prm.name}}`);
        }
      }
      const api = {
        type: 'REST',
        baseUrl,
        endpoint: p + (query.length ? `?${query.join('&')}` : ''),
        method: method.toUpperCase(),
      };
      const body = deref(spec, op.requestBody)?.content?.['application/json']?.schema;
      if (body && deref(spec, body).type !== 'object')
        throw new Error('the JSON request body must be an object');
      if (body) api.requestBodyTemplate = bodyInputs(spec, body, '', '', true, inputs, required);
      for (const v of Object.values(inputs)) if (v.description === undefined) delete v.description;
      const secured = (op.security ?? spec.security ?? []).some((s) => Object.keys(s).length > 0);
      return {
        api,
        inputSchema: { type: 'object', properties: inputs, required },
        summary: op.description ?? op.summary ?? '',
        host: new URL(baseUrl).host,
        secured,
      };
    }
  }
  throw new Error(`operation ${operationId} is not in ${rel}`);
}

/** An auth config allows a host when one of its allowedHosts matches it exactly or as *.domain. */
export function allowsHost(authConfig, host) {
  return (authConfig.allowedHosts ?? []).some(
    (h) => h === host || (h.startsWith('*.') && host.endsWith(h.slice(1))),
  );
}
