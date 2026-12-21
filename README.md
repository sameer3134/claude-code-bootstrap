# claude-code-bootstrap

Detect a repository's stack and generate a project-specific set of Claude Code skills for it.

You keep one library of generic skill templates (backend, frontend, cloud, review, workflow chains).
The `/bootstrap` command reads your repo (languages, frameworks, test/lint commands, source paths),
fills the `{{PLACEHOLDER}}` tokens with those values, and writes only the commands that fit your stack
into `.claude/skills/`. It also writes a `CLAUDE.md` and a `.claudeignore`.

Detection and template filling are plain, tested Node code (no LLM involved), so the same repo always
produces the same output. If any `{{PLACEHOLDER}}` would be left in a generated command, the run fails.

## Install

Requires Node.js 18+ and [Claude Code](https://claude.com/claude-code).

**As a Claude Code plugin** (once the repo is pushed to GitHub):

```
/plugin marketplace add sameer3134/claude-testing
/plugin install claude-bootstrap@claude-bootstrap
```

The skill is then `/claude-bootstrap:bootstrap`. **Or with npm:**

```bash
npx claude-code-bootstrap        # or: npx claude-bootstrap
```

This copies `.claude/` (the `/bootstrap` skill, templates, agents and a minimal `settings.json`)
into the current directory. It never overwrites existing files unless you pass `--force`.

## Quick start

1. In your project root, run `npx claude-code-bootstrap`.
2. Open Claude Code in that directory.
3. Run `/bootstrap` and confirm the detected stack when asked. Or skip Claude: `npx claude-bootstrap hydrate`.

When it finishes you have tailored commands such as `/backend-api-scaffold`,
`/general-create-plan` and `/chains-bugfix-workflow`, a `CLAUDE.md` with your stack and paths,
and a `.claudeignore`. Templates stay in `.claude/templates/` so you can re-run after your stack changes
(add `--cleanup` to delete them).

[Graphify](#graphify-optional) is optional. Nothing needs it.

## Before / after

A template (generic):

```markdown
{{FE_LINT_COMMAND}} {{FE_PATH_COMPONENTS}}/<ComponentName>/
{{FE_TEST_COMMAND}} {{FE_PATH_COMPONENTS}}/<ComponentName>/
```

The generated command in a Next.js project:

```markdown
npm run lint src/components/<ComponentName>/
npm test src/components/<ComponentName>/
```

## CLI options

`npx claude-bootstrap` (install), `npx claude-bootstrap detect [--json]`, `npx claude-bootstrap hydrate [options]`.

| Option | Applies to | Effect |
|--------|-----------|--------|
| `--dry-run` | install, hydrate | Show what would be written, write nothing |
| `--force` | install, hydrate | Overwrite existing files |
| `--settings-only` | install | Copy only `settings.json` |
| `--templates-only` | install | Restore `.claude/templates/` |
| `--set KEY=VALUE` | hydrate | Override a detected value, e.g. `--set BE_TEST_COMMAND="make test"` |
| `--cleanup` | hydrate | Delete `.claude/templates/` after success |
| `--cwd <dir>` | all | Run against another directory |

## What's included

**Skill:** `/bootstrap` (also `/bootstrap chain=<name>` to generate a `WORKFLOW.md` for one chain).

**Templates** (74, in `.claude/templates/`; they become skills after `/bootstrap`). Each template keeps its main
instructions in `template.md` and long examples in `references/`, which the skill loads only when needed:

| Category | Count | Examples |
|----------|-------|----------|
| `backend/` | 11 | `api-scaffold`, `db-migrate`, `security-scan`, `test-harness` |
| `frontend/` | 11 | `component-scaffold`, `accessibility-audit`, `performance-audit` |
| `cloud/` | 8 | `docker-optimize`, `k8s-manifest`, `monitor-setup` |
| `general/` | 30 | `create_plan`, `implement_plan`, `smart-debug`, `commit`, `pr-review` |
| `review/` | 8 | `pr-enhance`, `deps-audit`, `compliance-check`, `multi-agent-review` |
| `chains/` | 6 | `feature-workflow`, `bugfix-workflow`, `security-workflow`, `pr-pipeline` |

**Agents** (13, in `.claude/agents/`): `architect-reviewer`, `code-reviewer`, `codebase-analyzer`,
`codebase-locator`, `codebase-pattern-finder`, `debugger`, `linear-searcher`, `linear-ticket-reader`,
`performance-engineer`, `security-auditor`, `thoughts-analyzer`, `thoughts-locator`,
`web-search-researcher`.

See [.claude/templates/GUIDE.md](.claude/templates/GUIDE.md) for how templates and chains fit together.

## Graphify (optional)

If you have run `/graphify` and `graphify-out/` exists, `/bootstrap` fills each
command's `## Graphify Context` section with node-importance scores. If `graphify-out/` does not exist,
that section is removed from the generated commands.

## Security note

The package ships a minimal `.claude/settings.json` (no permission grants). It does not ship any
`settings.local.json`. Keep your own local permission overrides out of version control.

## How detection works

Reads manifests and directory layout only; it never executes your code. Recognised: Node (Next.js, React, Vue, Nuxt,
Svelte, Angular, Astro, Remix, Express, Fastify, NestJS, Koa, Hono), Python (FastAPI, Django, Flask), Go (Gin, Echo, Fiber),
Java (Spring Boot), Rust; Docker/Compose, Kubernetes, Terraform, GitHub Actions/GitLab CI/CircleCI; PostgreSQL/MySQL/MongoDB/SQLite.
Values it cannot detect (Slack channel, region, ...) become `TODO(...)` markers that you can fill with `--set`.

## Development

```bash
npm test             # unit tests + snapshot tests against test/fixtures/
npm run test:update  # accept intentional snapshot changes
npm run validate     # template frontmatter, package contents, plugin manifests, fixture dry-runs
```

CI (`.github/workflows/ci.yml`) runs both on Node 18/20/22. Fixtures: `test/fixtures/{fastapi-backend,nextjs-frontend,monorepo}`.

## Roadmap

Planned, not yet implemented: optional hooks, trimming the largest templates further.

## License

[MIT](LICENSE)
