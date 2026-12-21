'use strict';
// Cross-platform test runner: finds *.test.js and runs them with node:test (Node >= 18).
// `node test/run.js --update` rewrites the snapshots in test/snapshots/.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.test.js')).sort().map(f => path.join(__dirname, f));
const env = { ...process.env };
if (process.argv.includes('--update')) env.UPDATE_SNAPSHOTS = '1';
const r = spawnSync(process.execPath, ['--test', ...files], { stdio: 'inherit', env });
process.exit(r.status === null ? 1 : r.status);
