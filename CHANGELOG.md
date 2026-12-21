# Changelog

## 2.0.0

### Breaking
- The `/init` command is now the `/bootstrap` skill (`/init` clashed with Claude Code's built-in `/init`). The old `/claude-code-bootstrap` name from 1.x is gone too.
- Generated output is now skills: `.claude/skills/<category>-<name>/SKILL.md` with a `references/` folder, instead of `.claude/commands/<category>/<name>.md`. Invoke as `/backend-api-scaffold`, not `/backend:api-scaffold`.
- `.claude/settings.local.json` is no longer shipped. 1.x published it, and it granted `Bash(*)` to everyone who installed the package.
- Node.js 18 or newer is required (was 16).
- Templates are no longer deleted automatically after hydration; pass `--cleanup` to remove them.

### Added
- Deterministic stack detection and placeholder substitution in code (`src/`), replacing LLM-driven filling. New CLI subcommands: `detect [--json]` and `hydrate [--dry-run] [--force] [--cleanup] [--set KEY=VALUE] [--cwd dir]`.
- Hydration fails if any `{{UPPER_SNAKE}}` placeholder would be left in the output.
- Detection for Node, Python, Go, Java and Rust projects, monorepos, Docker/Compose, Kubernetes, Terraform, GitHub Actions/GitLab CI/CircleCI and common databases. Values that cannot be detected become `TODO(...)` markers.
- Managed `CLAUDE.md` block (existing content is kept) and `.claudeignore` generation.
- Tests (`node:test`): unit tests, fixture projects (`fastapi-backend`, `nextjs-frontend`, `monorepo`) and snapshot tests run through the CLI.
- GitHub Actions CI (Node 18/20/22 on Ubuntu and Windows) and `npm run validate`: template frontmatter and dependency graph, package contents, plugin manifests, fixture dry-runs.
- Claude Code plugin and marketplace manifests (`.claude-plugin/`).
- README, MIT LICENSE, and 10 templates and 13 agents merged in from the 1.2.0 package.

### Changed
- Templates split into `template.md` plus `references/` files: main files went from about 37,800 to about 10,300 lines (median 95; 17 are still over 200 lines). No content was removed.
- Graphify is optional: the `## Graphify Context` section is stripped when `graphify-out/` is absent.
- The installer now also copies `.claude/agents/`.
- `FE_EXT` placeholder added for file extensions (`FE_LANGUAGE` is now only the language name).

### Fixed
- Removed the pre-approval of the non-existent `hack/spec_metadata.sh` from `settings.json`.
- Restored `init.sql` in `backend/api-scaffold` (a blind rename had turned it into `claude-code-bootstrap.sql`).
