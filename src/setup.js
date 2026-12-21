'use strict';

const fs = require('fs');
const path = require('path');

const PACKAGE_ROOT = path.join(__dirname, '..');
const SOURCE_CLAUDE = path.join(PACKAGE_ROOT, '.claude');
const GITIGNORE_ENTRY = '.claude/templates/';

function copyDir(src, dest, force, dryRun) {
  if (!dryRun && !fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const results = { copied: [], skipped: [] };
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      const sub = copyDir(srcPath, destPath, force, dryRun);
      results.copied.push(...sub.copied);
      results.skipped.push(...sub.skipped);
    } else {
      if (fs.existsSync(destPath) && !force) {
        results.skipped.push(destPath);
      } else {
        if (!dryRun) fs.copyFileSync(srcPath, destPath);
        results.copied.push(destPath);
      }
    }
  }

  return results;
}

function copyFile(src, dest, force, dryRun) {
  if (fs.existsSync(dest) && !force) return { copied: [], skipped: [dest] };
  if (!dryRun) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
  return { copied: [dest], skipped: [] };
}

function merge(a, b) {
  return { copied: [...a.copied, ...b.copied], skipped: [...a.skipped, ...b.skipped] };
}

// Append .claude/templates/ to .gitignore so it's never committed.
// Templates are temporary — /bootstrap hydrates them into skills/.
function ensureGitignore(target, dryRun) {
  const gitignorePath = path.join(target, '.gitignore');
  if (!fs.existsSync(gitignorePath)) return;

  const contents = fs.readFileSync(gitignorePath, 'utf8');
  if (contents.includes(GITIGNORE_ENTRY)) return;

  if (!dryRun) {
    const sep = contents.endsWith('\n') ? '' : '\n';
    fs.appendFileSync(gitignorePath, `${sep}# claude-bootstrap: removed after /bootstrap\n${GITIGNORE_ENTRY}\n`);
  }
  console.log(`Updated : .gitignore (+${GITIGNORE_ENTRY})`);
}

async function run({ cwd, force = false, dryRun = false, settingsOnly = false, templatesOnly = false } = {}) {
  const target = cwd || process.cwd();
  const destClaude = path.join(target, '.claude');

  const label = dryRun ? '[DRY RUN] ' : '';
  console.log(`\n${label}Claude Bootstrap Protocol v${require('../package.json').version}`);
  console.log(`${'─'.repeat(50)}`);
  console.log(`Target: ${target}\n`);

  let totals = { copied: [], skipped: [] };

  if (templatesOnly) {
    const templatesSrc = path.join(SOURCE_CLAUDE, 'templates');
    if (fs.existsSync(templatesSrc)) {
      totals = merge(totals, copyDir(templatesSrc, path.join(destClaude, 'templates'), force, dryRun));
    }
  } else if (settingsOnly) {
    for (const f of ['settings.json']) {
      const src = path.join(SOURCE_CLAUDE, f);
      if (fs.existsSync(src)) {
        totals = merge(totals, copyFile(src, path.join(destClaude, f), force, dryRun));
      }
    }
  } else {
    // Full install: settings + skills/bootstrapbootstrap.md + templates
    for (const f of ['settings.json']) {
      const src = path.join(SOURCE_CLAUDE, f);
      if (fs.existsSync(src)) {
        totals = merge(totals, copyFile(src, path.join(destClaude, f), force, dryRun));
      }
    }

    const skillsSrc = path.join(SOURCE_CLAUDE, 'skills');
    if (fs.existsSync(skillsSrc)) {
      totals = merge(totals, copyDir(skillsSrc, path.join(destClaude, 'skills'), force, dryRun));
    }

    const agentsSrc = path.join(SOURCE_CLAUDE, 'agents');
    if (fs.existsSync(agentsSrc)) {
      totals = merge(totals, copyDir(agentsSrc, path.join(destClaude, 'agents'), force, dryRun));
    }

    const templatesSrc = path.join(SOURCE_CLAUDE, 'templates');
    if (fs.existsSync(templatesSrc)) {
      totals = merge(totals, copyDir(templatesSrc, path.join(destClaude, 'templates'), force, dryRun));
    }

    const scriptsSrc = path.join(SOURCE_CLAUDE, 'scripts');
    if (fs.existsSync(scriptsSrc)) {
      totals = merge(totals, copyDir(scriptsSrc, path.join(destClaude, 'scripts'), force, dryRun));
    }

    for (const f of ['worktree-prefix', 'worktree-symlinks']) {
      const src = path.join(SOURCE_CLAUDE, f);
      if (fs.existsSync(src)) {
        totals = merge(totals, copyFile(src, path.join(destClaude, f), force, dryRun));
      }
    }

    ensureGitignore(target, dryRun);
  }

  console.log(`Copied  : ${totals.copied.length} file(s)`);
  if (totals.skipped.length) {
    console.log(`Skipped : ${totals.skipped.length} file(s) already exist (use --force to overwrite)`);
  }

  if (!dryRun && totals.copied.length > 0) {
    if (templatesOnly) {
      console.log('\nTemplates restored. Run /bootstrap (or: npx claude-code-bootstrap hydrate --force) to re-hydrate.\n');
    } else {
      console.log(`
Next steps:
  1. Open Claude Code in this directory
  2. Run /bootstrap   (detects your stack and generates .claude/skills/)
     or, without Claude:  npx claude-code-bootstrap hydrate
`);
    }
  } else if (dryRun) {
    console.log('\nRun without --dry-run to apply.\n');
  } else {
    console.log('\nNothing to do. Use --force to overwrite existing files.\n');
  }
}

module.exports = run;
module.exports.run = run;
