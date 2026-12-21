'use strict';

const fs = require('fs');
const path = require('path');
const { scriptCmd, firstExistingDir, join, isDir, exists, readText } = require('./detect');

const NONE = 'none detected';
const todo = label => `TODO(${label})`;

/**
 * Turn a detection result into a value for EVERY placeholder the templates use.
 * Returns { values, sources } where sources[KEY] is one of:
 *   detected | default | todo | override
 * Nothing here is random or time-dependent, so the same repo always yields the same output.
 */
function buildValues(det, overrides = {}) {
  const values = {};
  const sources = {};
  const set = (key, value, source) => {
    values[key] = value;
    sources[key] = source;
  };
  const detected = (k, v) => set(k, v, 'detected');
  const dflt = (k, v) => set(k, v, 'default');
  const needsTodo = (k, label) => set(k, todo(label), 'todo');
  const pick = (k, v, fallback) => (v ? detected(k, v) : dflt(k, fallback));

  const root = det.root;
  const be = det._be;
  const fe = det._fe;
  const cloud = det.cloud;
  const makeTargets = new Set((readText(root, 'Makefile').match(/^[A-Za-z0-9_-]+(?=:)/gm) || []));

  // ---------- commands ----------
  function commands(c) {
    const out = {};
    if (!c) return out;
    const dirPrefix = c.dir === '.' ? '' : `cd ${c.dir} && `;
    if (c.ecosystem === 'node') {
      const s = c.scripts;
      const sc = n => (s[n] ? scriptCmd(c.runner, n) : null);
      out.test = sc('test');
      out.lint = sc('lint');
      out.build = sc('build');
      out.start = sc('dev') || sc('start');
      out.typecheck = sc('typecheck') || sc('type-check') || (c.language === 'TypeScript' ? 'npx tsc --noEmit' : null);
      out.format = sc('format') || sc('fmt');
      out.sync = `${c.runner} install`;
      if (c.dir !== '.') for (const k of Object.keys(out)) if (out[k] && k !== 'typecheck') out[k] = `${dirPrefix}${out[k]}`;
    } else if (c.ecosystem === 'python') {
      const t = c.text;
      out.test = c.testFramework === 'pytest' ? `${dirPrefix}pytest` : `${dirPrefix}python -m unittest`;
      out.lint = /ruff/.test(t) ? `${dirPrefix}ruff check .` : /flake8/.test(t) ? `${dirPrefix}flake8` : /pylint/.test(t) ? `${dirPrefix}pylint .` : null;
      out.format = /ruff/.test(t) ? `${dirPrefix}ruff format .` : /black/.test(t) ? `${dirPrefix}black .` : null;
      out.typecheck = /mypy/.test(t) ? `${dirPrefix}mypy .` : null;
      const mainRel = ['app/main.py', 'main.py', 'src/main.py'].find(f => exists(c.abs, f));
      const mod = mainRel ? mainRel.replace(/\.py$/, '').replace(/\//g, '.') : null;
      if (c.framework === 'FastAPI' && mod) out.start = `${dirPrefix}uvicorn ${mod}:app --reload`;
      else if (c.framework === 'Django') out.start = `${dirPrefix}python manage.py runserver`;
      else if (c.framework === 'Flask') out.start = `${dirPrefix}flask run`;
      if (isDir(c.abs, 'alembic') || exists(c.abs, 'alembic.ini')) out.migrate = `${dirPrefix}alembic upgrade head`;
      else if (c.framework === 'Django') out.migrate = `${dirPrefix}python manage.py migrate`;
      out.sync = exists(c.abs, 'requirements.txt') ? `${dirPrefix}pip install -r requirements.txt` : `${dirPrefix}pip install -e .`;
    } else if (c.ecosystem === 'go') {
      Object.assign(out, { test: 'go test ./...', lint: 'go vet ./...', build: 'go build ./...', start: 'go run .', format: 'gofmt -l .', sync: 'go mod download' });
    } else if (c.ecosystem === 'java') {
      const m = c.maven ? './mvnw' : './gradlew';
      Object.assign(out, { test: c.maven ? `${m} test` : `${m} test`, build: c.maven ? `${m} package` : `${m} build`, sync: c.maven ? `${m} dependency:resolve` : `${m} dependencies` });
    } else if (c.ecosystem === 'rust') {
      Object.assign(out, { test: 'cargo test', lint: 'cargo clippy', build: 'cargo build', start: 'cargo run', format: 'cargo fmt', sync: 'cargo fetch' });
    }
    for (const [k, target] of [['test', 'test'], ['lint', 'lint'], ['build', 'build']]) {
      if (!out[k] && makeTargets.has(target)) out[k] = `make ${target}`;
    }
    if (!out.migrate && makeTargets.has('migrate')) out.migrate = 'make migrate';
    return out;
  }
  const bc = commands(be);
  const fc = commands(fe);

  const cmd = (key, v, label) => (v ? detected(key, v) : set(key, `(no ${label} detected)`, 'default'));
  cmd('BE_TEST_COMMAND', bc.test, 'backend test command');
  cmd('BE_LINT_COMMAND', bc.lint, 'backend lint command');
  cmd('BE_BUILD_COMMAND', bc.build, 'backend build command');
  cmd('BE_START_COMMAND', bc.start, 'backend start command');
  cmd('BE_MIGRATE_COMMAND', bc.migrate, 'migration command');
  cmd('BE_PIPELINE_COMMAND', null, 'pipeline command');
  cmd('FE_TEST_COMMAND', fc.test, 'frontend test command');
  cmd('FE_LINT_COMMAND', fc.lint, 'frontend lint command');
  cmd('FE_BUILD_COMMAND', fc.build, 'frontend build command');
  cmd('FE_START_COMMAND', fc.start, 'frontend start command');
  const any = k => bc[k] || fc[k] || null;
  cmd('TEST_COMMAND', any('test'), 'test command');
  cmd('LINT_COMMAND', any('lint'), 'lint command');
  cmd('BUILD_COMMAND', any('build'), 'build command');
  cmd('TYPECHECK_COMMAND', any('typecheck'), 'typecheck command');
  cmd('FORMAT_COMMAND', any('format'), 'format command');
  cmd('MIGRATE_COMMAND', bc.migrate, 'migration command');
  cmd('SYNC_COMMAND', any('sync'), 'sync command');
  cmd('CHECK_COMMAND', makeTargets.has('check') ? 'make check' : any('typecheck') || any('lint'), 'check command');

  // ---------- stack ----------
  const na = 'not applicable (not detected in this repo)';
  pick('BE_FRAMEWORK', be && be.framework, na);
  pick('BE_LANGUAGE', be && be.language, na);
  pick('BE_RUNTIME', be && be.runtime, na);
  pick('BE_TEST_FRAMEWORK', be && be.testFramework, NONE);
  pick('BE_MODULE', be && (be.dir === '.' ? det.projectName : path.basename(be.dir)), na);
  pick('BE_MIGRATION_TOOL', be && (bc.migrate && /alembic/.test(bc.migrate) ? 'Alembic' : be.framework === 'Django' ? 'Django migrations' : null), NONE);
  dflt('BE_PIPELINE_FRAMEWORK', NONE);
  dflt('BE_MOCK_TOOL', NONE);
  const aiHit = be && /langgraph|langchain|anthropic|openai/.exec(be.text || '');
  pick('BE_AI_FRAMEWORK', aiHit && { langgraph: 'LangGraph', langchain: 'LangChain', anthropic: 'Anthropic SDK', openai: 'OpenAI SDK' }[aiHit[0]], NONE);

  pick('FE_FRAMEWORK', fe && fe.framework, na);
  const feTs = fe && fe.language === 'TypeScript';
  pick('FE_LANGUAGE', fe && fe.language, na);
  dflt('FE_EXT', feTs ? 'ts' : 'js');
  pick('FE_RUNTIME', fe && fe.runtime, na);
  pick('FE_STYLE_SYSTEM', fe && fe.styleSystem, 'plain CSS');
  pick('FE_STATE_MANAGER', fe && fe.stateManager, 'local component state');
  pick('FE_TEST_FRAMEWORK', fe && fe.testFramework, NONE);
  pick('FE_BUNDLER', fe && fe.bundler, NONE);
  pick('FE_A11Y_TOOL', fe && fe.a11yTool, 'axe-core');
  pick('FE_RUNNER', fe && ({ npm: 'npx', pnpm: 'pnpm dlx', yarn: 'yarn dlx' }[fe.runner]), 'npx');
  dflt('FE_BROWSER', 'Chromium');
  pick('FE_MODULE', fe && (fe.dir === '.' ? det.projectName : path.basename(fe.dir)), na);
  const sm = fe && fe.stateManager;
  const hooks = /Redux/.test(sm || '')
    ? ['useSelector(selector)', 'useDispatch()']
    : sm === 'Zustand'
      ? ['useStore(selector)', 'useStore.getState()']
      : sm === 'Pinia'
        ? ['useStore()', 'useStore()']
        : null;
  if (hooks) {
    detected('FE_STATE_MANAGER_READ_HOOK', hooks[0]);
    detected('FE_STATE_MANAGER_DISPATCH_HOOK', hooks[1]);
  } else {
    dflt('FE_STATE_MANAGER_READ_HOOK', 'useState()');
    dflt('FE_STATE_MANAGER_DISPATCH_HOOK', 'setState()');
  }
  const fw = fe && fe.framework;
  const importStmt = /React|Next|Remix/.test(fw || '')
    ? "import React from 'react';"
    : fw === 'Vue' || fw === 'Nuxt'
      ? "import { defineComponent } from 'vue';"
      : fw === 'Angular'
        ? "import { Component } from '@angular/core';"
        : null;
  pick('FE_FRAMEWORK_IMPORT_STATEMENT', importStmt, '// import your framework here');

  const primary = be || fe;
  pick('LANGUAGE', primary && primary.language, na);
  pick('DB_TYPE', det.database, NONE);
  pick('TEST_FRAMEWORK', (be && be.testFramework) || (fe && fe.testFramework), NONE);
  pick('MIGRATION_TOOL', values.BE_MIGRATION_TOOL !== NONE ? values.BE_MIGRATION_TOOL : null, NONE);
  const lang = primary && primary.language;
  dflt('NAMING_CONVENTION', lang === 'Python' || lang === 'Rust' ? 'snake_case (functions), PascalCase (classes)' : lang === 'Go' ? 'MixedCaps' : 'camelCase (functions), PascalCase (components/classes)');
  dflt('FILE_NAMING_CONVENTION', lang === 'Python' || lang === 'Rust' ? 'snake_case' : 'match the existing files in the directory');
  pick('AI_FRAMEWORK', values.BE_AI_FRAMEWORK !== NONE ? values.BE_AI_FRAMEWORK : null, NONE);
  dflt('AI_MODEL', 'Claude');

  // ---------- paths ----------
  const pathFor = (key, c, cands, fallbackRel) => {
    const base = c ? c.dir : '.';
    const found = firstExistingDir(root, base, cands);
    if (found) detected(key, found);
    else dflt(key, join(base, fallbackRel));
  };
  const B = be, F = fe;
  pathFor('BE_PATH_API', B, ['app/api', 'app/routers', 'app/routes', 'src/api', 'src/routes', 'api', 'routes', 'routers'], 'src/api');
  pathFor('BE_PATH_MODELS', B, ['app/models', 'src/models', 'models'], 'src/models');
  pathFor('BE_PATH_MIGRATIONS', B, ['alembic', 'migrations', 'db/migrations', 'prisma/migrations'], 'migrations');
  pathFor('BE_PATH_TESTS', B, ['tests', 'test', 'spec', '__tests__'], 'tests');
  pathFor('BE_PATH_SRC', B, ['src', 'app', 'lib'], '.');
  pathFor('BE_PATH_PIPELINES', B, ['pipelines', 'etl', 'src/pipelines'], 'pipelines');
  pathFor('BE_PATH_DAGS', B, ['dags', 'airflow/dags'], 'dags');
  pathFor('BE_PATH_CONFIG', B, ['config', 'settings', 'app/core', 'app/config'], 'config');
  pathFor('BE_PATH_MOCKS', B, ['mocks', '__mocks__', 'tests/mocks'], 'mocks');
  pathFor('BE_PATH_ROUTES', B, ['routes', 'src/routes', 'app/routes', 'app/routers'], 'routes');
  pathFor('BE_PATH_SCHEMAS', B, ['schemas', 'app/schemas', 'src/schemas'], 'schemas');
  pathFor('FE_PATH_COMPONENTS', F, ['src/components', 'components', 'app/components', 'src/app/components'], 'src/components');
  pathFor('FE_PATH_PAGES', F, ['src/pages', 'pages', 'src/app', 'app'], 'src/pages');
  pathFor('FE_PATH_STYLES', F, ['src/styles', 'styles', 'app/styles'], 'src/styles');
  pathFor('FE_PATH_HOOKS', F, ['src/hooks', 'hooks'], 'src/hooks');
  pathFor('FE_PATH_UTILS', F, ['src/utils', 'utils', 'src/lib', 'lib'], 'src/utils');
  pathFor('FE_PATH_SRC', F, ['src', 'app'], '.');
  pathFor('FE_PATH_TESTS', F, ['__tests__', 'tests', 'test', 'src/__tests__'], '__tests__');
  pathFor('FE_PATH_ASSETS', F, ['public', 'src/assets', 'assets'], 'public');
  const pp = (k, v) => set(k, values[v], sources[v]);
  pp('PATH_TESTS', be ? 'BE_PATH_TESTS' : 'FE_PATH_TESTS');
  pp('PATH_SRC', be ? 'BE_PATH_SRC' : 'FE_PATH_SRC');
  pathFor('PATH_CONFIG', null, ['config', 'settings'], 'config');
  dflt('PATH_THOUGHTS', 'thoughts');
  dflt('PATH_PLANS', 'thoughts/shared/plans');
  dflt('PATH_RESEARCH', 'thoughts/shared/research');
  dflt('PATH_TICKETS', 'thoughts/shared/tickets');
  needsTodo('PATH_WUI', 'web-ui module path');
  needsTodo('PATH_DAEMON', 'daemon module path');

  // ---------- cloud ----------
  const dockerfileText = readText(root, cloud.dockerfile || '__none__');
  const fromLine = /^FROM\s+(\S+)/im.exec(dockerfileText);
  const defaultBase = { node: 'node:20-alpine', python: 'python:3.12-slim', go: 'golang:1.22-alpine', java: 'eclipse-temurin:21-jre', rust: 'rust:1.80-slim' }[(primary || {}).ecosystem] || 'alpine:3.20';
  pick('CLOUD_BASE_IMAGE', fromLine && fromLine[1], defaultBase);
  const provider = cloud.provider;
  pick('CLOUD_PROVIDER', provider, NONE);
  const byProv = (k, map) => pick(k, provider && map[provider], NONE);
  byProv('CLOUD_K8S_SERVICE', { AWS: 'EKS', GCP: 'GKE', Azure: 'AKS' });
  byProv('CLOUD_OBJECT_STORAGE', { AWS: 'S3', GCP: 'Cloud Storage', Azure: 'Blob Storage' });
  byProv('CLOUD_DB_SERVICE', { AWS: 'RDS', GCP: 'Cloud SQL', Azure: 'Azure Database' });
  byProv('CLOUD_SERVERLESS', { AWS: 'Lambda', GCP: 'Cloud Functions', Azure: 'Azure Functions' });
  byProv('CLOUD_MESSAGING', { AWS: 'SQS', GCP: 'Pub/Sub', Azure: 'Service Bus' });
  byProv('CLOUD_DNS', { AWS: 'Route 53', GCP: 'Cloud DNS', Azure: 'Azure DNS' });
  byProv('CLOUD_LOAD_BALANCER', { AWS: 'ALB', GCP: 'Cloud Load Balancing', Azure: 'Azure Load Balancer' });
  byProv('CLOUD_NETWORK', { AWS: 'VPC', GCP: 'VPC', Azure: 'VNet' });
  byProv('CLOUD_IAM', { AWS: 'AWS IAM', GCP: 'Google Cloud IAM', Azure: 'Azure RBAC' });
  byProv('CLOUD_REGISTRY', { AWS: 'ECR', GCP: 'Artifact Registry', Azure: 'ACR' });
  pick('CLOUD_CONTAINER_TOOL', cloud.dockerfile || cloud.compose ? 'Docker' : null, NONE);
  pick('CLOUD_ORCHESTRATOR', cloud.k8s ? 'Kubernetes' : cloud.compose ? 'Docker Compose' : null, NONE);
  pick('CLOUD_IAC_TOOL', cloud.iac === 'terraform' ? 'Terraform' : null, NONE);
  pick('CLOUD_CI_TOOL', cloud.ciTool, NONE);
  dflt('CLOUD_CD_TOOL', NONE);
  const infraBlob = [dockerfileText, readText(root, cloud.compose || '__none__')].join(' ').toLowerCase() + ' ' + [be, fe].map(c => (c && c.text) || '').join(' ');
  pick('CLOUD_ERROR_TRACKER', /sentry/.test(infraBlob) ? 'Sentry' : null, NONE);
  pick('CLOUD_MONITORING_TOOL', /datadog/.test(infraBlob) ? 'Datadog' : /prometheus/.test(infraBlob) ? 'Prometheus' : null, NONE);
  pick('MONITORING_TOOL', values.CLOUD_MONITORING_TOOL !== NONE ? values.CLOUD_MONITORING_TOOL : values.CLOUD_ERROR_TRACKER !== NONE ? values.CLOUD_ERROR_TRACKER : null, NONE);
  pick('CLOUD_TRACING_TOOL', /opentelemetry|jaeger/.test(infraBlob) ? 'OpenTelemetry' : null, NONE);
  dflt('CLOUD_LOG_STACK', NONE);
  dflt('CLOUD_ALERTING_TOOL', NONE);
  pick('CLOUD_INGRESS', cloud.k8s && /ingress-nginx|nginx/.test(infraBlob) ? 'nginx' : null, 'nginx');
  pick('CLOUD_PACKAGE_MANAGER', exists(root, 'Chart.yaml') || isDir(root, 'helm') || isDir(root, 'charts') ? 'Helm' : null, NONE);
  const imageName = String(det.projectName).replace(/^@[^/]+\//, '').toLowerCase().replace(/[^a-z0-9._-]/g, '-');
  dflt('CLOUD_BUILD_COMMAND', `docker build -t ${imageName} .`);
  dflt('CLOUD_RUN_COMMAND', `docker run --rm ${imageName}`);
  dflt('CLOUD_PUSH_COMMAND', `docker push ${imageName}`);
  pick('CLOUD_DEPLOY_COMMAND', cloud.k8s ? `kubectl apply -f ${cloud.k8s}/` : cloud.compose ? 'docker compose up -d --build' : null, '(no deploy command detected)');
  pick('CLOUD_STATUS_COMMAND', cloud.k8s ? 'kubectl get pods' : cloud.compose ? 'docker compose ps' : null, '(no status command detected)');
  dflt('CLOUD_HELM_COMMAND', 'helm');
  pick('CLOUD_IAC_COMMAND', cloud.iac === 'terraform' ? 'terraform plan' : null, '(no IaC command detected)');
  pick('CLOUD_PATH_DOCKERFILE', cloud.dockerfile, 'Dockerfile');
  pick('CLOUD_PATH_COMPOSE', cloud.compose, 'docker-compose.yml');
  pick('CLOUD_PATH_K8S', cloud.k8s ? `${cloud.k8s}/` : null, 'k8s/');
  pick('CLOUD_PATH_CI', cloud.ci, '.github/workflows');
  pick('CLOUD_PATH_IAC', cloud.iac ? `${cloud.iac}/` : null, 'terraform/');
  pathFor('CLOUD_PATH_MONITORING', null, ['monitoring', 'observability'], 'monitoring');
  pathFor('CLOUD_PATH_DEPLOY', null, ['deploy', 'scripts/deploy'], 'deploy');
  pathFor('CLOUD_PATH_HELM', null, ['helm', 'charts'], 'helm');
  pathFor('CLOUD_PATH_LOGS', null, ['logging', 'logs'], 'logging');
  pathFor('CLOUD_PATH_CONFIG', null, ['config'], 'config');

  // ---------- project / workflow ----------
  dflt('PROJECT_NAME', det.projectName);
  dflt('USER_NAME', 'the developer');
  const gh = isDir(root, '.github');
  pick('TICKET_TOOL', gh ? 'GitHub Issues' : null, NONE);
  pick('TICKET_CLI_COMMAND', gh ? 'gh issue' : null, NONE);
  dflt('TICKET_ID', gh ? '#123' : 'ISSUE-123');
  dflt('NOTES_TOOL', 'Markdown files in thoughts/');
  dflt('BRANCH_PREFIX', 'feat/');
  dflt('COMMIT_FORMAT', 'Conventional Commits: type(scope): subject');
  dflt('REVIEW_REQUIRED_COUNT', '1');
  dflt('PR_SIZE_LIMIT', '400 changed lines');
  dflt('PR_TEMPLATE_PATH', '.github/pull_request_template.md');
  dflt('ERROR_CODE_PREFIX', 'ERR');
  dflt('MIGRATION_NAMING_CONVENTION', 'timestamp_description');
  dflt('DEPLOY_STRATEGY', 'rolling update');
  dflt('ROLLBACK_STRATEGY', 'redeploy the previous release');
  needsTodo('DEFAULT_REVIEWER', 'default reviewer');
  needsTodo('SLACK_CHANNEL', 'slack channel');
  needsTodo('ALERT_EMAIL', 'alert email');
  needsTodo('ONCALL_RUNBOOK_URL', 'on-call runbook url');
  needsTodo('PAGERDUTY_SERVICE_ID', 'pagerduty service id');
  needsTodo('MONITORING_DASHBOARD_URL', 'monitoring dashboard url');
  needsTodo('INTERNAL_DOCS_URL', 'internal docs url');
  needsTodo('REPO_URL', 'repository url');
  needsTodo('CLOUD_REGION', 'cloud region');
  needsTodo('RDS_ENDPOINT', 'database endpoint');
  needsTodo('VPC_ID', 'vpc id');
  needsTodo('ECS_CLUSTER', 'ecs cluster');
  needsTodo('S3_BUCKET_ARTIFACTS', 'artifacts bucket');
  needsTodo('SECRETS_MANAGER_PREFIX', 'secrets manager prefix');
  needsTodo('CDN_URL', 'cdn url');
  // Filled by hydrate() depending on whether graphify-out/ exists.
  dflt('GRAPH_IMPORTANCE_LOGIC', '');

  for (const [k, v] of Object.entries(overrides)) set(k, String(v), 'override');
  return { values, sources };
}

module.exports = { buildValues, NONE, todo };
