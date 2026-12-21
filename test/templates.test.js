'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { loadTemplates, validateTemplates, topoSort, findCycle, selectFolders } = require('../src/templates');
const { detect } = require('../src/detect');
const { buildValues } = require('../src/values');
const { findPlaceholders } = require('../src/hydrate');
const { TEMPLATES, FIXTURES } = require('./helpers');
const path = require('path');

const library = loadTemplates(TEMPLATES);

test('the shipped template library is structurally valid', () => {
  assert.ok(library.length >= 70);
  assert.deepEqual(validateTemplates(library), []);
});

test('validateTemplates flags dangling references, unknown skip_if and cycles', () => {
  const mk = (id, meta) => ({ id, text: '---\nx: 1\n---\n', meta: { skip_if: [], depends_on: [], chains_to: [], ...meta } });
  const errs = validateTemplates([
    mk('a/one', { depends_on: ['a/missing'], skip_if: ['no_such_flag'] }),
    mk('a/two', { chains_to: ['a/three'] }),
    mk('a/three', { chains_to: ['a/two'] }),
  ]);
  assert.ok(errs.some(e => /depends_on "a\/missing"/.test(e)));
  assert.ok(errs.some(e => /unknown skip_if "no_such_flag"/.test(e)));
  assert.ok(errs.some(e => /cycle in chains_to/.test(e)));
});

test('topoSort puts dependencies first and rejects cycles', () => {
  const mk = (id, dep = []) => ({ id, meta: { depends_on: dep, priority: 'high' } });
  const order = topoSort([mk('b', ['a']), mk('a'), mk('c', ['b'])]).map(t => t.id);
  assert.deepEqual(order, ['a', 'b', 'c']);
  assert.throws(() => topoSort([mk('x', ['y']), mk('y', ['x'])]), /Cycle/);
});

test('findCycle returns null for a DAG', () => {
  assert.equal(findCycle(new Map([['a', ['b']], ['b', []]])), null);
});

test('selectFolders follows the project-type table and the cloud rule', () => {
  assert.deepEqual(selectFolders('frontend-only', false), ['frontend', 'general', 'review', 'chains']);
  assert.ok(selectFolders('backend-only', true).includes('cloud'));
  assert.ok(!selectFolders('monorepo', false).includes('cloud'));
});

test('every placeholder used by any template has a value (so hydration can never leave one behind)', () => {
  const needed = new Set();
  for (const t of library) findPlaceholders(t.text).forEach(k => needed.add(k));
  for (const fx of ['fastapi-backend', 'nextjs-frontend', 'monorepo']) {
    const { values } = buildValues(detect(path.join(FIXTURES, fx)));
    const missing = [...needed].filter(k => !(k in values));
    assert.deepEqual(missing, [], `${fx}: placeholders without values`);
  }
});
