#!/usr/bin/env node
'use strict';
// CI gate: template frontmatter/dependency graph, package contents, dry-run on every fixture.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { loadTemplates, validateTemplates } = require('../src/templates');

const root = path.join(__dirname, '..');
const errors = [];

// 1. Templates: frontmatter present, depends_on/chains_to exist, skip_if known, no cycles.
const templates = loadTemplates(path.join(root, '.claude', 'templates'));
errors.push(...validateTemplates(templates));
console.log(`templates: ${templates.length} checked`);

// 2. The published package must not contain local settings or tests/fixtures.
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const pack = spawnSync(npm, ['pack', '--dry-run', '--json'], { cwd: root, encoding: 'utf8', shell: process.platform === 'win32' });
if (pack.status !== 0) errors.push(`npm pack failed: ${pack.stderr}`);
else {
  const files = JSON.parse(pack.stdout)[0].files.map(f => f.path);
  for (const bad of files.filter(f => /settings\.local\.json$|^test\/|\.env/.test(f))) errors.push(`package would publish "${bad}"`);
  console.log(`package: ${files.length} files`);
}

// 3. Plugin + marketplace manifests agree with package.json and point at real files.
const readJson = f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8'));
const pkgJson = readJson('package.json');
const plugin = readJson('.claude-plugin/plugin.json');
const market = readJson('.claude-plugin/marketplace.json');
if (plugin.version !== pkgJson.version) errors.push(`plugin.json version ${plugin.version} != package.json ${pkgJson.version}`);
for (const p of market.plugins) {
  if (p.name !== plugin.name) errors.push(`marketplace entry "${p.name}" != plugin name "${plugin.name}"`);
  if (p.version && p.version !== pkgJson.version) errors.push(`marketplace version ${p.version} != package.json ${pkgJson.version}`);
}
for (const p of [].concat(plugin.skills || [], plugin.agents || [])) {
  if (!fs.existsSync(path.join(root, p))) errors.push(`plugin.json path missing: ${p}`);
}
const agentFiles = fs.readdirSync(path.join(root, '.claude', 'agents')).filter(f => f.endsWith('.md'));
if (agentFiles.length !== (plugin.agents || []).length) errors.push('plugin.json agents list is out of date with .claude/agents/');
console.log('plugin manifests: ok');

// 4. CLI dry-run on every fixture (must exit 0 and write nothing).
const fixtures = path.join(root, 'test', 'fixtures');
for (const name of fs.readdirSync(fixtures)) {
  const r = spawnSync(process.execPath, [path.join(root, 'bin', 'cli.js'), 'hydrate', '--dry-run', '--cwd', path.join(fixtures, name)], { encoding: 'utf8' });
  if (r.status !== 0) errors.push(`dry-run failed on fixture ${name}: ${r.stderr || r.stdout}`);
  else console.log(`dry-run ok: ${name}`);
}

if (errors.length) {
  console.error('\nValidation failed:\n' + errors.map(e => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log('\nAll checks passed.');
