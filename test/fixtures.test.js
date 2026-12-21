'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { detect } = require('../src/detect');
const { copyFixture, walk, sha, matchSnapshot, FIXTURES } = require('./helpers');
const { findPlaceholders } = require('../src/hydrate');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');
const cli = (cwd, ...a) => spawnSync(process.execPath, [CLI, ...a, '--cwd', cwd], { encoding: 'utf8' });

const EXPECTED = {
  'fastapi-backend': { type: 'backend-only', be: 'FastAPI', fe: null, db: 'PostgreSQL' },
  'nextjs-frontend': { type: 'frontend-only', be: null, fe: 'Next.js', db: null },
  monorepo: { type: 'monorepo', be: 'Gin', fe: 'React', db: null },
};

for (const [name, exp] of Object.entries(EXPECTED)) {
  test(`detect: ${name}`, () => {
    const d = detect(path.join(FIXTURES, name));
    assert.equal(d.projectType, exp.type);
    assert.equal(d.backend && d.backend.framework, exp.be);
    assert.equal(d.frontend && d.frontend.framework, exp.fe);
    assert.equal(d.database, exp.db);
  });

  test(`CLI hydrate: ${name} leaves no placeholders and matches snapshot`, () => {
    const tmp = copyFixture(name);
    const run = cli(tmp, 'hydrate');
    assert.equal(run.status, 0, run.stderr);

    const cmdDir = path.join(tmp, '.claude', 'skills');
    const files = walk(cmdDir);
    const skills = files.filter(f => f.endsWith('/SKILL.md'));
    assert.ok(skills.length > 40, `only ${skills.length} skills written`);
    for (const sk of skills) {
      const fm = fs.readFileSync(path.join(cmdDir, sk), 'utf8').split('---')[1];
      assert.ok(fm.includes(`name: ${sk.split('/')[0]}\n`), `${sk}: name must equal folder`);
      assert.match(fm, /description: ".+"/, `${sk}: description`);
    }

    const manifest = {};
    for (const f of files) {
      const text = fs.readFileSync(path.join(cmdDir, f), 'utf8');
      assert.deepEqual(findPlaceholders(text), [], `${name}/${f} still has placeholders`);
      assert.ok(!text.includes('Graphify Context'), `${name}/${f} kept the Graphify section`);
      manifest[f] = sha(text);
    }
    const claudeMd = fs.readFileSync(path.join(tmp, 'CLAUDE.md'), 'utf8');
    assert.deepEqual(findPlaceholders(claudeMd), []);
    assert.ok(fs.existsSync(path.join(tmp, '.claudeignore')));

    matchSnapshot(name, { projectType: exp.type, skills: manifest, claudeMd });
  });

  test(`CLI hydrate --dry-run writes nothing: ${name}`, () => {
    const tmp = copyFixture(name);
    const before = walk(tmp);
    const run = cli(tmp, 'hydrate', '--dry-run');
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(walk(tmp), before);
  });
}

test('category filtering: frontend-only gets no backend/cloud commands; backend-only gets no frontend', () => {
  const fe = copyFixture('nextjs-frontend');
  cli(fe, 'hydrate');
  const prefixes = d => new Set(fs.readdirSync(path.join(d, '.claude/skills')).map(n => n.split('-')[0]));
  assert.deepEqual([...prefixes(fe)].sort(), ['chains', 'frontend', 'general', 'review']);
  const be = copyFixture('fastapi-backend');
  cli(be, 'hydrate');
  const cats = prefixes(be);
  assert.ok(cats.has('backend') && cats.has('cloud') && !cats.has('frontend'));
});

test('detected values land in the generated commands', () => {
  const fe = copyFixture('nextjs-frontend');
  cli(fe, 'hydrate');
  const scaffold = fs.readFileSync(path.join(fe, '.claude/skills/frontend-component-scaffold/SKILL.md'), 'utf8');
  assert.ok(scaffold.includes('components/<ComponentName>/'));
  const ref = fs.readFileSync(path.join(fe, '.claude/skills/frontend-component-scaffold/references/07-step-10-validation-and-integration.md'), 'utf8');
  assert.ok(ref.includes('npm test components/<ComponentName>/'));
  assert.ok(scaffold.includes('references/07-step-10-validation-and-integration.md'));
  const be = copyFixture('fastapi-backend');
  cli(be, 'hydrate');
  const md = fs.readFileSync(path.join(be, 'CLAUDE.md'), 'utf8');
  assert.ok(md.includes('uvicorn app.main:app --reload') && md.includes('pytest'));
});

test('CLI: unknown subcommand and bad --set fail with a message', () => {
  const tmp = copyFixture('nextjs-frontend');
  assert.notEqual(cli(tmp, 'frobnicate').status, 0);
  const bad = cli(tmp, 'hydrate', '--set', 'NOEQUALS');
  assert.notEqual(bad.status, 0);
  assert.match(bad.stderr, /KEY=VALUE/);
});

test('CLI: hydrate on an empty directory exits non-zero with guidance', () => {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'cb-empty-'));
  const r = cli(tmp, 'hydrate');
  assert.equal(r.status, 1);
  assert.match(r.stderr, /no recognisable code/);
});

test('every references/ link inside a generated skill points at a file that exists', () => {
  const tmp = copyFixture('monorepo');
  cli(tmp, 'hydrate');
  const base = path.join(tmp, '.claude', 'skills');
  let links = 0;
  for (const f of walk(base).filter(f => f.endsWith('/SKILL.md'))) {
    const text = fs.readFileSync(path.join(base, f), 'utf8');
    for (const m of text.matchAll(/\]\((references\/[^)]+)\)/g)) {
      links++;
      assert.ok(fs.existsSync(path.join(base, path.dirname(f), m[1])), `${f} -> ${m[1]} missing`);
    }
  }
  assert.ok(links > 100, `expected many reference links, saw ${links}`);
});
