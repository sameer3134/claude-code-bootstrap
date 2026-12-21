#!/usr/bin/env node
'use strict';
// One-off, lossless slimming: moves large fenced code blocks of each template into
// <name>/references/NN-<slug>.md and leaves a pointer. Result layout:
//   .claude/templates/<category>/<name>/template.md
//   .claude/templates/<category>/<name>/references/NN-<slug>.md
// Usage: node scripts/slim-templates.js [--min-block 15]
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '.claude', 'templates');
const minIdx = process.argv.indexOf('--min-block');
const MIN_BLOCK = minIdx !== -1 ? Number(process.argv[minIdx + 1]) : 15;
const CATS = ['backend', 'frontend', 'cloud', 'general', 'review', 'chains'];

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'example';

function slim(text) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const refs = [];
  let heading = 'example';
  let i = 0;
  // skip frontmatter
  if (lines[0] === '---') {
    i = lines.indexOf('---', 1) + 1;
    out.push(...lines.slice(0, i));
  }
  while (i < lines.length) {
    const line = lines[i];
    const h = /^#{1,6}\s+(.*)$/.exec(line);
    if (h) heading = h[1].replace(/[`*]/g, '').trim();
    const f = /^(\s*)(`{3,}|~{3,})(.*)$/.exec(line);
    if (!f) {
      out.push(line);
      i++;
      continue;
    }
    // find the matching close fence (same char, >= length, same-or-less indent)
    let j = i + 1;
    while (j < lines.length) {
      const c = /^(\s*)(`{3,}|~{3,})\s*$/.exec(lines[j]);
      if (c && c[2][0] === f[2][0] && c[2].length >= f[2].length) break;
      j++;
    }
    if (j >= lines.length) { // unterminated: keep as-is
      out.push(...lines.slice(i));
      break;
    }
    const block = lines.slice(i, j + 1);
    if (block.length >= MIN_BLOCK && !f[1]) {
      const n = String(refs.length + 1).padStart(2, '0');
      const file = `${n}-${slug(heading)}.md`;
      const lang = f[3].trim() || 'text';
      refs.push({ file, content: `# ${heading}\n\n_Reference example for the \`${path.basename(file, '.md')}\` section. Loaded on demand from the main file._\n\n${block.join('\n')}\n` });
      out.push(`> Full ${lang} example (${block.length - 2} lines) is in [references/${file}](references/${file}). Read it when you need the details.`);
    } else out.push(...block);
    i = j + 1;
  }
  return { main: out.join('\n'), refs };
}

let before = 0, after = 0, moved = 0;
for (const cat of CATS) {
  const dir = path.join(root, cat);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.md'))) {
    const src = path.join(dir, f);
    const text = fs.readFileSync(src, 'utf8');
    const { main, refs } = slim(text);
    const name = f.replace(/\.md$/, '');
    const tdir = path.join(dir, name);
    fs.mkdirSync(path.join(tdir, 'references'), { recursive: true });
    fs.writeFileSync(path.join(tdir, 'template.md'), main);
    for (const r of refs) fs.writeFileSync(path.join(tdir, 'references', r.file), r.content);
    if (!refs.length) fs.rmdirSync(path.join(tdir, 'references'));
    fs.rmSync(src);
    before += text.split('\n').length;
    after += main.split('\n').length;
    moved += refs.length;
  }
}
console.log(`main files: ${before} -> ${after} lines; ${moved} reference files`);
