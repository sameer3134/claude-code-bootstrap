'use strict';

const fs = require('fs');
const path = require('path');

// Deterministic stack detection: reads manifests and directory layout, never executes anything.

const FE_FRAMEWORKS = [
  ['next', 'Next.js'],
  ['nuxt', 'Nuxt'],
  ['@sveltejs/kit', 'SvelteKit'],
  ['svelte', 'Svelte'],
  ['@remix-run/react', 'Remix'],
  ['astro', 'Astro'],
  ['@angular/core', 'Angular'],
  ['vue', 'Vue'],
  ['react', 'React'],
];
const NODE_BE_FRAMEWORKS = [
  ['@nestjs/core', 'NestJS'],
  ['fastify', 'Fastify'],
  ['express', 'Express'],
  ['koa', 'Koa'],
  ['hono', 'Hono'],
];
const PY_FRAMEWORKS = [
  ['fastapi', 'FastAPI'],
  ['django', 'Django'],
  ['flask', 'Flask'],
];
const BUNDLERS = [
  ['vite', 'Vite'],
  ['webpack', 'Webpack'],
  ['esbuild', 'esbuild'],
  ['parcel', 'Parcel'],
];
const STYLE = [
  ['tailwindcss', 'Tailwind CSS'],
  ['styled-components', 'styled-components'],
  ['@emotion/react', 'Emotion'],
  ['sass', 'Sass'],
];
const STATE = [
  ['@reduxjs/toolkit', 'Redux Toolkit'],
  ['redux', 'Redux'],
  ['zustand', 'Zustand'],
  ['pinia', 'Pinia'],
  ['jotai', 'Jotai'],
  ['mobx', 'MobX'],
  ['@tanstack/react-query', 'TanStack Query'],
];
const NODE_TEST = [
  ['vitest', 'Vitest'],
  ['jest', 'Jest'],
  ['mocha', 'Mocha'],
  ['@playwright/test', 'Playwright'],
];
const A11Y = [
  ['@axe-core/playwright', 'axe-core'],
  ['jest-axe', 'jest-axe'],
  ['axe-core', 'axe-core'],
  ['cypress-axe', 'cypress-axe'],
];

const CONTAINER_DIRS = ['apps', 'packages', 'services'];
const NAMED_DIRS = ['backend', 'api', 'server', 'frontend', 'web', 'client'];
const SKIP_DIRS = new Set(['node_modules', '.git', '.venv', 'venv', 'dist', 'build', '.next', '__pycache__']);

const exists = (...p) => fs.existsSync(path.join(...p));
const isDir = (...p) => exists(...p) && fs.statSync(path.join(...p)).isDirectory();
const readText = (...p) => (exists(...p) ? fs.readFileSync(path.join(...p), 'utf8') : '');
const toPosix = p => p.split(path.sep).join('/');

function readJson(...p) {
  try {
    return JSON.parse(readText(...p));
  } catch {
    return null;
  }
}

function subdirs(dir) {
  if (!isDir(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter(e => e.isDirectory() && !SKIP_DIRS.has(e.name) && !e.name.startsWith('.'))
    .map(e => e.name)
    .sort();
}

function firstMatch(table, names) {
  for (const [key, label] of table) if (names.has(key)) return label;
  return null;
}

function pkgRunner(abs) {
  if (exists(abs, 'pnpm-lock.yaml')) return 'pnpm';
  if (exists(abs, 'yarn.lock')) return 'yarn';
  return 'npm';
}

function scriptCmd(runner, name) {
  if (name === 'test') return `${runner} test`;
  if (runner === 'yarn' || runner === 'pnpm') return `${runner} ${name}`;
  return `npm run ${name}`;
}

/** Inspect one directory. Returns null if it has no recognised manifest. */
function analyzeDir(root, rel) {
  const abs = path.join(root, rel);
  const relPosix = toPosix(rel) || '.';
  const pkg = readJson(abs, 'package.json');
  const pyText = ['requirements.txt', 'pyproject.toml', 'Pipfile', 'setup.py'].map(f => readText(abs, f)).join('\n').toLowerCase();
  const hasPy = ['requirements.txt', 'pyproject.toml', 'Pipfile', 'setup.py'].some(f => exists(abs, f));
  const base = { dir: relPosix, abs };

  if (pkg) {
    const deps = new Set([...Object.keys(pkg.dependencies || {}), ...Object.keys(pkg.devDependencies || {})]);
    const scripts = pkg.scripts || {};
    const runner = pkgRunner(abs);
    const ts = deps.has('typescript') || exists(abs, 'tsconfig.json');
    const fe = firstMatch(FE_FRAMEWORKS, deps);
    const be = firstMatch(NODE_BE_FRAMEWORKS, deps);
    if (fe || be) {
      return {
        ...base,
        kind: fe ? 'frontend' : 'backend',
        ecosystem: 'node',
        framework: fe || be,
        language: ts ? 'TypeScript' : 'JavaScript',
        runtime: 'Node.js',
        runner,
        deps,
        scripts,
        pkgName: pkg.name || null,
        testFramework: firstMatch(NODE_TEST, deps) || (scripts.test ? 'custom (npm test)' : null),
        bundler: firstMatch(BUNDLERS, deps) || (deps.has('next') ? 'Next.js (Turbopack/Webpack)' : null),
        styleSystem: firstMatch(STYLE, deps),
        stateManager: firstMatch(STATE, deps),
        a11yTool: firstMatch(A11Y, deps),
        text: [...deps].join(' '),
      };
    }
  }

  if (hasPy) {
    const fw = firstMatch(PY_FRAMEWORKS.map(([k, l]) => [k, l]), new Set(PY_FRAMEWORKS.map(([k]) => k).filter(k => new RegExp(`(^|[^a-z0-9_-])${k}([^a-z0-9_-]|$)`).test(pyText))));
    return {
      ...base,
      kind: 'backend',
      ecosystem: 'python',
      framework: fw || 'Python',
      language: 'Python',
      runtime: 'Python',
      text: pyText,
      testFramework: /pytest/.test(pyText) || isDir(abs, 'tests') ? 'pytest' : null,
    };
  }
  if (exists(abs, 'go.mod')) {
    const mod = readText(abs, 'go.mod');
    const fw = /gin-gonic\/gin/.test(mod) ? 'Gin' : /labstack\/echo/.test(mod) ? 'Echo' : /gofiber\/fiber/.test(mod) ? 'Fiber' : 'Go net/http';
    return { ...base, kind: 'backend', ecosystem: 'go', framework: fw, language: 'Go', runtime: 'Go', text: mod.toLowerCase(), testFramework: 'go test' };
  }
  if (exists(abs, 'pom.xml') || exists(abs, 'build.gradle') || exists(abs, 'build.gradle.kts')) {
    const t = (readText(abs, 'pom.xml') + readText(abs, 'build.gradle') + readText(abs, 'build.gradle.kts')).toLowerCase();
    const maven = exists(abs, 'pom.xml');
    return { ...base, kind: 'backend', ecosystem: 'java', framework: /spring-boot/.test(t) ? 'Spring Boot' : 'Java', language: 'Java', runtime: 'JVM', text: t, maven, testFramework: 'JUnit' };
  }
  if (exists(abs, 'Cargo.toml')) {
    return { ...base, kind: 'backend', ecosystem: 'rust', framework: 'Rust', language: 'Rust', runtime: 'Rust', text: readText(abs, 'Cargo.toml').toLowerCase(), testFramework: 'cargo test' };
  }
  return null;
}

function discoverComponents(root) {
  const found = [];
  const seen = new Set();
  const add = rel => {
    if (seen.has(rel)) return;
    seen.add(rel);
    const c = analyzeDir(root, rel);
    if (c) found.push(c);
  };
  add('');
  for (const n of NAMED_DIRS) if (isDir(root, n)) add(n);
  const containerComponents = [];
  for (const c of CONTAINER_DIRS) {
    for (const s of subdirs(path.join(root, c))) {
      const rel = path.join(c, s);
      add(rel);
      if (found.some(f => f.dir === toPosix(rel))) containerComponents.push(toPosix(rel));
    }
  }
  return { components: found, containerComponents };
}

function firstExistingDir(root, base, candidates) {
  for (const c of candidates) {
    const rel = base && base !== '.' ? `${base}/${c}` : c;
    if (isDir(root, rel)) return rel;
  }
  return null;
}

function join(base, rel) {
  if (rel === '.') return base || '.';
  return base && base !== '.' ? `${base}/${rel}` : rel;
}

function hasTestFiles(root, comps) {
  const re = /(\.test\.|\.spec\.|^test_.*\.py$|_test\.(py|go)$)/;
  const walk = (dir, depth) => {
    if (depth > 5 || !isDir(dir)) return false;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (SKIP_DIRS.has(e.name) || e.name.startsWith('.')) continue;
        if (/^(tests?|__tests__|spec)$/.test(e.name) && fs.readdirSync(path.join(dir, e.name)).length) return true;
        if (walk(path.join(dir, e.name), depth + 1)) return true;
      } else if (re.test(e.name)) return true;
    }
    return false;
  };
  return walk(root, 0);
}

function detectCloud(root) {
  const compose = ['docker-compose.yml', 'docker-compose.yaml', 'compose.yml', 'compose.yaml'].find(f => exists(root, f)) || null;
  const dockerfile = exists(root, 'Dockerfile') ? 'Dockerfile' : null;
  const k8s = ['k8s', 'kubernetes'].find(d => isDir(root, d)) || null;
  const iac = ['terraform', 'infra', 'infrastructure'].find(d => isDir(root, d)) || null;
  let ci = null;
  let ciTool = null;
  if (isDir(root, '.github', 'workflows')) [ci, ciTool] = ['.github/workflows', 'GitHub Actions'];
  else if (exists(root, '.gitlab-ci.yml')) [ci, ciTool] = ['.gitlab-ci.yml', 'GitLab CI'];
  else if (isDir(root, '.circleci')) [ci, ciTool] = ['.circleci', 'CircleCI'];

  const sources = [readText(root, compose || '__none__')];
  for (const d of [iac, k8s, ci].filter(Boolean)) {
    if (isDir(root, d)) for (const f of fs.readdirSync(path.join(root, d)).slice(0, 40)) {
      const p = path.join(root, d, f);
      if (fs.statSync(p).isFile()) sources.push(fs.readFileSync(p, 'utf8'));
    }
  }
  const blob = sources.join('\n').toLowerCase();
  const provider = /provider\s+"aws"|\baws\b|amazonaws|ecr\./.test(blob)
    ? 'AWS'
    : /provider\s+"google"|\bgcp\b|gcr\.io|googleapis/.test(blob)
      ? 'GCP'
      : /provider\s+"azurerm"|\bazure\b|azurecr/.test(blob)
        ? 'Azure'
        : null;
  return { dockerfile, compose, k8s, iac, ci, ciTool, provider, any: !!(dockerfile || compose || k8s || iac || ci) };
}

function detectDb(root, comps) {
  const blob = (comps.map(c => c.text || '').join(' ') + ' ' + readText(root, 'docker-compose.yml') + readText(root, 'docker-compose.yaml')).toLowerCase();
  if (/psycopg|asyncpg|postgres|\bpg\b|pgx/.test(blob)) return 'PostgreSQL';
  if (/mysql|mariadb/.test(blob)) return 'MySQL';
  if (/mongodb|pymongo|mongoose|motor/.test(blob)) return 'MongoDB';
  if (/sqlite/.test(blob)) return 'SQLite';
  return null;
}

/** Main entry: returns a plain-object description of the repo. */
function detect(root) {
  root = path.resolve(root);
  const { components, containerComponents } = discoverComponents(root);
  const frontends = components.filter(c => c.kind === 'frontend');
  const backends = components.filter(c => c.kind === 'backend');
  const cloud = detectCloud(root);

  let projectType;
  if (containerComponents.length >= 2) projectType = 'monorepo';
  else if (frontends.length && backends.some(b => !frontends.some(f => f.dir === b.dir))) projectType = 'fullstack';
  else if (frontends.length) projectType = 'frontend-only';
  else if (backends.length) projectType = 'backend-only';
  else projectType = 'empty';

  const be = backends[0] || null;
  const fe = frontends[0] || null;
  const db = detectDb(root, components);

  const skip = new Set();
  if (!cloud.dockerfile && !cloud.compose) skip.add('no_docker');
  if (!cloud.k8s) skip.add('no_k8s');
  if (!fe) skip.add('no_frontend');
  if (!be) skip.add('no_backend');
  if (!db) skip.add('no_db');
  if (!cloud.ci) skip.add('no_ci');
  if (!cloud.provider) skip.add('no_cloud');
  if (!hasTestFiles(root, components)) skip.add('no_tests');

  return {
    root,
    projectName: (readJson(root, 'package.json') || {}).name || path.basename(root),
    projectType,
    components: components.map(({ abs, deps, scripts, text, ...rest }) => rest),
    backend: be,
    frontend: fe,
    cloud,
    database: db,
    skipIf: [...skip].sort(),
    includeCloud: cloud.any,
    // Internal, used by values.js (not JSON-serialised by the CLI)
    _be: be,
    _fe: fe,
  };
}

module.exports = { detect, analyzeDir, scriptCmd, firstExistingDir, join, isDir, exists, readText, toPosix };
