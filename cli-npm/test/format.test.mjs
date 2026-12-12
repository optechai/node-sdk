import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse, stringify, skillMentions, atMentions, slug } from '../sync/format.mjs';

test('front matter is optional and round-trips', () => {
  assert.deepEqual(parse('Just text.\n'), { data: {}, body: 'Just text.' });
  const t = stringify({ description: 'Use for refunds', name: undefined }, 'Body');
  assert.equal(t, '---\ndescription: Use for refunds\n---\nBody\n');
  assert.deepEqual(parse(t), { data: { description: 'Use for refunds' }, body: 'Body' });
  assert.equal(stringify({}, 'Only body'), 'Only body\n');
});

test('front matter must be key: value lines', () => {
  assert.throws(() => parse('---\n- a\n---\nx'), /key: value/);
});

test('skill mentions skip URLs and and/or', () => {
  const m = skillMentions('Load /(Refund policy) or /billing. See https://x.com/path and/or 1/2.');
  assert.deepEqual(m, [
    { name: 'Refund policy', bracketed: true },
    { name: 'billing', bracketed: false },
  ]);
});

test('at mentions skip email addresses', () => {
  assert.deepEqual(atMentions('Call @remove_member{t=@token} or @(Escalate billing). Mail a@b.com'), [
    'remove_member',
    'token',
    'Escalate billing',
  ]);
});

test('slug', () => assert.equal(slug('Refund policy: EU!'), 'refund-policy-eu'));
