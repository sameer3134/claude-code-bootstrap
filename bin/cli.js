#!/usr/bin/env node
'use strict';

const path = require('path');
const args = process.argv.slice(2);

const HELP = `
claude-code-bootstrap: detect your stack and generate project-specific Claude Code skills

Usage:
  npx claude-code-bootstrap [install options]       Copy .claude/ (command, templates, agents) into this repo
  npx claude-code-bootstrap detect [--json]         Show the detected stack (writes nothing)
  npx claude-code-bootstrap hydrate [options]       Fill templates deterministically and write .claude/skills/

Install options:
  --force            Overwrite existing files
  --dry-run          Preview what would be copied without writing
  --settings-only    Copy only settings.json
  --templates-only   Restore templates only (use before re-running hydrate)

Hydrate options:
  --dry-run          Report what would be written, write nothing
  --force            Overwrite existing generated skills
  --cleanup          Delete .claude/templates/ after a successful run
  --set KEY=VALUE    Override a detected value (repeatable), e.g. --set BE_TEST_COMMAND="make test"

Common:
  --cwd <dir>        Run against another directory
  --help, -h         Show this help
`;

function flagValue(name) {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : null;
}

function parseOverrides() {
  const out = {};
  args.forEach((a, i) => {
    if (a !== '--set') return;
    const kv = args[i + 1] || '';
    const eq = kv.indexOf('=');
    if (eq < 1) throw new Error(`--set expects KEY=VALUE, got "${kv}"`);
    out[kv.slice(0, eq)] = kv.slice(eq + 1);
  });
  return out;
}

const cwd = path.resolve(flagValue('--cwd') || process.cwd());
const sub = args[0] && !args[0].startsWith('-') ? args[0] : null;

if (args.includes('--help') || args.includes('-h')) {
  console.log(HELP);
  process.exit(0);
}

function runDetect() {
  const { detect } = require('../src/detect');
  const d = detect(cwd);
  if (args.includes('--json')) {
    const { _be, _fe, backend, frontend, ...rest } = d;
    const slim = c => c && { dir: c.dir, framework: c.framework, language: c.language };
    console.log(JSON.stringify({ ...rest, backend: slim(backend), frontend: slim(frontend) }, null, 2));
  } else {
    console.log(`Project type : ${d.projectType}`);
    if (d.backend) console.log(`Backend      : ${d.backend.framework} (${d.backend.language}) in ${d.backend.dir}`);
    if (d.frontend) console.log(`Frontend     : ${d.frontend.framework} (${d.frontend.language}) in ${d.frontend.dir}`);
    console.log(`Database     : ${d.database || 'none detected'}`);
    console.log(`Cloud infra  : ${d.cloud.any ? 'yes' : 'no'}`);
    console.log(`skip_if      : ${d.skipIf.join(', ') || '(none)'}`);
  }
}

function runHydrate() {
  const { hydrate } = require('../src/hydrate');
  const dryRun = args.includes('--dry-run');
  const r = hydrate({ cwd, dryRun, force: args.includes('--force'), cleanup: args.includes('--cleanup'), overrides: parseOverrides() });
  if (r.status === 'empty') {
    console.error('This repo has no recognisable code yet (no package.json, requirements.txt, go.mod, ...).\nScaffold your project first, then re-run.');
    process.exit(1);
  }
  console.log(`${dryRun ? '[DRY RUN] ' : ''}Project type: ${r.projectType}`);
  console.log(`Skills ${dryRun ? 'to write' : 'written'}: ${r.written.length}   skipped (exist): ${r.skipped.length}   filtered out: ${r.filtered.length}`);
  if (r.skipped.length) console.log('Use --force to overwrite existing skills.');
  if (r.todo.length) console.log(`Needs your input (TODO markers): ${r.todo.join(', ')}  (set with --set KEY=VALUE)`);
  console.log(`Used defaults for: ${r.defaults.length} value(s)`);
  console.log(`Also: ${r.files.join(', ')}`);
}

try {
  if (sub === 'detect') runDetect();
  else if (sub === 'hydrate') runHydrate();
  else if (sub) throw new Error(`Unknown command "${sub}". Run with --help.`);
  else {
    const setup = require('../src/setup');
    setup({
      force: args.includes('--force'),
      dryRun: args.includes('--dry-run'),
      settingsOnly: args.includes('--settings-only'),
      templatesOnly: args.includes('--templates-only'),
      cwd,
    })
      .then(() => process.exit(0))
      .catch(err => {
        console.error('\nError:', err.message);
        process.exit(1);
      });
  }
} catch (err) {
  console.error('\nError:', err.message);
  process.exit(1);
}
