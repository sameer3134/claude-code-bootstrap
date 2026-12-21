'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { substitute, findPlaceholders, stripGraphifySection, upsertManagedBlock, hydrate } = require('../src/hydrate');
const { copyFixture, TEMPLATES } = require('./helpers');

test('substitute replaces every occurrence of known placeholders', () => {
  const used = new Set();
  const out = substitute('{{A}} and {{A}} and {{B_1}}', { A: 'x', B_1: 'y' }, used);
  assert.equal(out, 'x and x and y');
  assert.deepEqual([...used].sort(), ['A', 'B_1']);
});

test('substitute leaves unknown placeholders so the leftover check can catch them', () => {
  const out = substitute('{{KNOWN}} {{UNKNOWN}}', { KNOWN: 'ok' });
  assert.equal(out, 'ok {{UNKNOWN}}');
  assert.deepEqual(findPlaceholders(out), ['UNKNOWN']);
});

test('non-placeholder braces are template content, not leftovers', () => {
  const text = 'tag: ${{ github.sha }}\nlabel: {{migration_id}}\nconst {{ Pool }} = x;\nf"{{literal}}"';
  assert.deepEqual(findPlaceholders(text), []);
  assert.equal(substitute(text, { migration_id: 'no' }), text);
});

test('values are inserted verbatim (no $-pattern surprises)', () => {
  assert.equal(substitute('run: {{CMD}}', { CMD: "echo '$&' $1" }), "run: echo '$&' $1");
});

test('stripGraphifySection removes the whole section and nothing else', () => {
  const src = '---\nmodel: x\n---\n\n## Graphify Context\n{{GRAPH_IMPORTANCE_LOGIC}}\n> Instruction to future Claude: "..."\n\n# Title\n\nBody {{X}}\n';
  const out = stripGraphifySection(src);
  assert.ok(!out.includes('Graphify'));
  assert.ok(!out.includes('GRAPH_IMPORTANCE_LOGIC'));
  assert.ok(out.includes('# Title\n\nBody {{X}}'));
  assert.ok(out.startsWith('---\nmodel: x\n---\n'));
});

test('stripGraphifySection is a no-op without the section', () => {
  assert.equal(stripGraphifySection('# T\n\nx\n'), '# T\n\nx\n');
});

test('upsertManagedBlock appends once and then replaces in place', () => {
  const block = (n) => `<!-- claude-bootstrap:start -->\nv${n}\n<!-- claude-bootstrap:end -->\n`;
  const first = upsertManagedBlock('# Mine\n\ncustom\n', block(1));
  assert.ok(first.startsWith('# Mine\n\ncustom\n'));
  const second = upsertManagedBlock(first, block(2));
  assert.equal(second.match(/claude-bootstrap:start/g).length, 1);
  assert.ok(second.includes('v2') && !second.includes('v1'));
  assert.ok(second.startsWith('# Mine\n\ncustom\n'));
});

test('hydrate on an empty repo reports status "empty" and writes nothing', () => {
  const fs2 = require('fs');
  const tmp = fs2.mkdtempSync(path.join(require('os').tmpdir(), 'cb-empty-'));
  const r = hydrate({ cwd: tmp, templatesDir: TEMPLATES });
  assert.equal(r.status, 'empty');
  assert.deepEqual(fs2.readdirSync(tmp), []);
});

test('hydrate throws when a template uses a placeholder with no value', () => {
  const tmp = copyFixture('nextjs-frontend');
  const tdir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cb-tpl-'));
  fs.mkdirSync(path.join(tdir, 'general'));
  fs.writeFileSync(path.join(tdir, 'general', 'bad.md'), '---\ndescription: x\nskip_if: []\n---\nUse {{NOT_A_REAL_KEY}} here\n');
  assert.throws(() => hydrate({ cwd: tmp, templatesDir: tdir }), /Unresolved placeholder.*NOT_A_REAL_KEY/);
});

test('--set style overrides win over detection', () => {
  const tmp = copyFixture('nextjs-frontend');
  const r = hydrate({ cwd: tmp, templatesDir: TEMPLATES, dryRun: true, overrides: { FE_TEST_COMMAND: 'make fe-test' } });
  assert.equal(r.values.FE_TEST_COMMAND, 'make fe-test');
  assert.equal(r.sources.FE_TEST_COMMAND, 'override');
});

test('output is deterministic: two runs produce identical files', () => {
  const a = copyFixture('fastapi-backend');
  const b = copyFixture('fastapi-backend');
  hydrate({ cwd: a, templatesDir: TEMPLATES });
  hydrate({ cwd: b, templatesDir: TEMPLATES });
  const read = d => fs.readFileSync(path.join(d, 'CLAUDE.md'), 'utf8') + fs.readFileSync(path.join(d, '.claude/skills/backend-api-scaffold/SKILL.md'), 'utf8');
  assert.equal(read(a), read(b));
});

test('re-running skips existing commands unless force, and keeps user CLAUDE.md content', () => {
  const tmp = copyFixture('nextjs-frontend');
  fs.writeFileSync(path.join(tmp, 'CLAUDE.md'), '# My notes\n\nkeep me\n');
  const first = hydrate({ cwd: tmp, templatesDir: TEMPLATES });
  const second = hydrate({ cwd: tmp, templatesDir: TEMPLATES });
  assert.equal(second.written.length, 0);
  assert.equal(second.skipped.length, first.written.length);
  assert.equal(hydrate({ cwd: tmp, templatesDir: TEMPLATES, force: true }).written.length, first.written.length);
  const md = fs.readFileSync(path.join(tmp, 'CLAUDE.md'), 'utf8');
  assert.ok(md.includes('keep me'));
  assert.equal(md.match(/claude-bootstrap:start/g).length, 1);
});

test('Graphify section is stripped when graphify-out/ is absent and kept (filled) when present', () => {
  const without = copyFixture('nextjs-frontend');
  hydrate({ cwd: without, templatesDir: TEMPLATES });
  const f = '.claude/skills/general-commit/SKILL.md';
  assert.ok(!fs.readFileSync(path.join(without, f), 'utf8').includes('Graphify'));

  const withG = copyFixture('nextjs-frontend');
  fs.mkdirSync(path.join(withG, 'graphify-out'));
  fs.writeFileSync(path.join(withG, 'graphify-out', 'GRAPH_REPORT.md'), '# report');
  hydrate({ cwd: withG, templatesDir: TEMPLATES });
  const txt = fs.readFileSync(path.join(withG, f), 'utf8');
  assert.ok(txt.includes('## Graphify Context') && txt.includes('graphify-out/GRAPH_REPORT.md'));
  assert.deepEqual(findPlaceholders(txt), []);
});
