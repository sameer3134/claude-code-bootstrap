'use strict';

const fs = require('fs');
const path = require('path');
const { parse } = require('./frontmatter');

const CATEGORIES = ['backend', 'frontend', 'cloud', 'general', 'review', 'chains'];

const FOLDERS_BY_TYPE = {
  'backend-only': ['backend', 'general', 'review', 'chains'],
  'frontend-only': ['frontend', 'general', 'review', 'chains'],
  fullstack: ['backend', 'frontend', 'general', 'review', 'chains'],
  monorepo: ['backend', 'frontend', 'cloud', 'general', 'review', 'chains'],
};

const asList = v => (Array.isArray(v) ? v : v ? [v] : []);

/**
 * Load every template under `dir` (a .claude/templates folder). Two layouts are accepted:
 *   <category>/<name>.md                      (single file)
 *   <category>/<name>/template.md + references/*.md   (slimmed)
 * Returns [{id, category, name, file, text, refs:[{rel, text}], meta}].
 */
function loadTemplates(dir) {
  const out = [];
  const read = f => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
  for (const category of CATEGORIES) {
    const catDir = path.join(dir, category);
    if (!fs.existsSync(catDir)) continue;
    for (const entry of fs.readdirSync(catDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      let file, name, refs = [];
      if (entry.isFile() && entry.name.endsWith('.md')) {
        file = path.join(catDir, entry.name);
        name = entry.name.replace(/\.md$/, '');
      } else if (entry.isDirectory() && fs.existsSync(path.join(catDir, entry.name, 'template.md'))) {
        file = path.join(catDir, entry.name, 'template.md');
        name = entry.name;
        const refDir = path.join(catDir, entry.name, 'references');
        if (fs.existsSync(refDir)) {
          refs = fs.readdirSync(refDir).filter(n => n.endsWith('.md')).sort().map(n => ({ rel: `references/${n}`, text: read(path.join(refDir, n)) }));
        }
      } else continue;
      const text = read(file);
      const { data } = parse(text);
      out.push({
        id: `${category}/${name}`,
        category,
        name,
        file,
        text,
        refs,
        meta: {
          ...data,
          skip_if: asList(data.skip_if),
          depends_on: asList(data.depends_on),
          chains_to: asList(data.chains_to),
        },
      });
    }
  }
  return out;
}

/** Which categories apply: project-type table + cloud/ only when cloud infra exists. */
function selectFolders(projectType, hasCloudInfra) {
  const base = (FOLDERS_BY_TYPE[projectType] || ['general', 'review', 'chains']).filter(c => c !== 'cloud');
  const folders = [...base];
  if (hasCloudInfra) folders.push('cloud');
  return folders;
}

const PRIORITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };

/** Order so that depends_on comes first; ties broken by priority then id. Throws on cycles. */
function topoSort(templates) {
  const byId = new Map(templates.map(t => [t.id, t]));
  const indeg = new Map(templates.map(t => [t.id, 0]));
  const edges = new Map(templates.map(t => [t.id, []]));
  for (const t of templates) {
    for (const dep of t.meta.depends_on) {
      if (!byId.has(dep)) continue; // dependency not selected (skipped or filtered out)
      edges.get(dep).push(t.id);
      indeg.set(t.id, indeg.get(t.id) + 1);
    }
  }
  const rank = t => PRIORITY_RANK[t.meta.priority] ?? 4;
  const cmp = (a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id);
  const ready = templates.filter(t => indeg.get(t.id) === 0).sort(cmp);
  const order = [];
  while (ready.length) {
    const t = ready.shift();
    order.push(t);
    for (const next of edges.get(t.id)) {
      indeg.set(next, indeg.get(next) - 1);
      if (indeg.get(next) === 0) {
        ready.push(byId.get(next));
        ready.sort(cmp);
      }
    }
  }
  if (order.length !== templates.length) {
    const stuck = templates.filter(t => !order.includes(t)).map(t => t.id);
    throw new Error(`Cycle in depends_on among: ${stuck.join(', ')}`);
  }
  return order;
}

/** Cycle detection on a directed graph key -> [keys]. Returns the cycle path or null. */
function findCycle(graph) {
  const state = new Map();
  const stack = [];
  function visit(n) {
    state.set(n, 1);
    stack.push(n);
    for (const m of graph.get(n) || []) {
      if (state.get(m) === 1) return [...stack.slice(stack.indexOf(m)), m];
      if (!state.has(m)) {
        const c = visit(m);
        if (c) return c;
      }
    }
    stack.pop();
    state.set(n, 2);
    return null;
  }
  for (const n of graph.keys()) {
    if (!state.has(n)) {
      const c = visit(n);
      if (c) return c;
    }
  }
  return null;
}

/** Static checks on the template library. Returns a list of error strings (empty = valid). */
function validateTemplates(templates) {
  const errors = [];
  const ids = new Set(templates.map(t => t.id));
  const KNOWN_SKIP = new Set(['no_docker', 'no_k8s', 'no_frontend', 'no_backend', 'no_db', 'no_ci', 'no_cloud', 'no_tests']);
  for (const t of templates) {
    if (!/^---\n/.test(t.text)) {
      errors.push(`${t.id}: missing frontmatter`);
      continue;
    }
    for (const dep of t.meta.depends_on) if (!ids.has(dep)) errors.push(`${t.id}: depends_on "${dep}" is not a template`);
    for (const nxt of t.meta.chains_to) if (!ids.has(nxt)) errors.push(`${t.id}: chains_to "${nxt}" is not a template`);
    for (const s of t.meta.skip_if) if (!KNOWN_SKIP.has(s)) errors.push(`${t.id}: unknown skip_if "${s}"`);
  }
  for (const key of ['depends_on', 'chains_to']) {
    const graph = new Map(templates.map(t => [t.id, t.meta[key].filter(x => ids.has(x))]));
    const cycle = findCycle(graph);
    if (cycle) errors.push(`cycle in ${key}: ${cycle.join(' -> ')}`);
  }
  return errors;
}

module.exports = { CATEGORIES, FOLDERS_BY_TYPE, loadTemplates, selectFolders, topoSort, validateTemplates, findCycle };
