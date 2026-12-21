'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parse } = require('../src/frontmatter');

test('parses scalars, inline lists and block lists', () => {
  const { data, body } = parse('---\nmodel: sonnet\ndepends_on: [a/b, "c/d"]\nskip_if: []\nchains_to:\n  - x/y\n  - z/w\n---\n# Body\n');
  assert.equal(data.model, 'sonnet');
  assert.deepEqual(data.depends_on, ['a/b', 'c/d']);
  assert.deepEqual(data.skip_if, []);
  assert.deepEqual(data.chains_to, ['x/y', 'z/w']);
  assert.equal(body, '# Body\n');
});

test('tolerates a blank line before the closing fence and CRLF', () => {
  const { data } = parse('---\r\npriority: high\r\n\r\n---\r\nbody');
  assert.equal(data.priority, 'high');
});

test('documents without frontmatter are returned untouched', () => {
  const r = parse('# Just markdown');
  assert.equal(r.hasFrontmatter, false);
  assert.equal(r.body, '# Just markdown');
});
