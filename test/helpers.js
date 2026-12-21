'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const assert = require('node:assert/strict');

const FIXTURES = path.join(__dirname, 'fixtures');
const SNAPSHOTS = path.join(__dirname, 'snapshots');
const TEMPLATES = path.join(__dirname, '..', '.claude', 'templates');

/** Copy a fixture into a fresh temp dir so tests never write into the repo. */
function copyFixture(name) {
  // Random parent, stable folder name: PROJECT_NAME is derived from the folder, so it must not vary.
  const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'cb-')), name);
  fs.cpSync(path.join(FIXTURES, name), tmp, { recursive: true });
  return tmp;
}

function walk(dir, base = dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p, base));
    else out.push(path.relative(base, p).split(path.sep).join('/'));
  }
  return out.sort();
}

const sha = text => crypto.createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex').slice(0, 16);

/** Compare `actual` with test/snapshots/<name>.json; UPDATE_SNAPSHOTS=1 rewrites it. */
function matchSnapshot(name, actual) {
  const file = path.join(SNAPSHOTS, `${name}.json`);
  const json = JSON.stringify(actual, null, 2) + '\n';
  if (process.env.UPDATE_SNAPSHOTS === '1' || !fs.existsSync(file)) {
    fs.mkdirSync(SNAPSHOTS, { recursive: true });
    fs.writeFileSync(file, json);
    return;
  }
  assert.equal(json, fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n'), `Snapshot "${name}" changed. If intended, run: npm run test:update`);
}

module.exports = { FIXTURES, TEMPLATES, copyFixture, walk, sha, matchSnapshot };
