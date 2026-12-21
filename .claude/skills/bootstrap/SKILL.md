---
name: bootstrap
description: Detect this repo's stack and generate project-specific skills (backend, frontend, cloud, review, workflow chains) from templates. Use when setting up Claude Code in a repo or after the stack changes.
argument-hint: "[chain=<chain-id>] [--force] [--dry-run]"
disable-model-invocation: true
---

# /bootstrap

**CLI to use.** If `${CLAUDE_PLUGIN_ROOT}` below was replaced by a real path (this skill is running from the plugin), run the CLI as `node "${CLAUDE_PLUGIN_ROOT}/bin/cli.js"`. Otherwise use `npx claude-code-bootstrap`. Written as `<cli>` in the steps.

Detection and template filling are done by the `claude-bootstrap` CLI, not by you. Do not fill placeholders by hand: the CLI gives identical output for identical input, and fails if any `{{PLACEHOLDER}}` would be left behind.

Arguments: `$ARGUMENTS` (optional: `chain=<chain-id>`, `--force`, `--dry-run`).

## Steps

1. **Detect.** Run `<cli> detect` and show the result (project type, backend, frontend, database, cloud infra) to the developer.
   - If it exits non-zero with "no recognisable code yet", tell the developer to scaffold their project first (e.g. `npm create vite`, `django-admin startproject`, `go mod init`) and stop. Do not create any files.
2. **Confirm.** Ask the developer to confirm the detection. If something is wrong or they want a different command (for example a custom test command), collect `KEY=VALUE` overrides. Valid keys are the `{{KEYS}}` used in `.claude/templates/`; run `grep -rhoE '\{\{[A-Z0-9_]+\}\}' .claude/templates | sort -u` to list them.
3. **Preview (optional).** `<cli> hydrate --dry-run` shows how many commands will be written and which were filtered out.
4. **Hydrate.** Run `<cli> hydrate [--force] [--set KEY=VALUE ...]`. It:
   - picks template folders for the project type (`cloud/` only if Docker, k8s, Terraform or CI config exists),
   - drops templates whose `skip_if` matches (for example `no_frontend`),
   - writes one skill per template to `.claude/skills/<category>-<name>/SKILL.md` (long examples sit in its `references/` folder), `CLAUDE.md` (a managed block; your own content is kept) and `.claudeignore`,
   - removes the `## Graphify Context` section unless `graphify-out/GRAPH_REPORT.md` exists.
5. **Report.** Tell the developer how many skills were written and that they are invoked as `/<category>-<name>` (for example `/backend-api-scaffold`) and list the `TODO(...)` values the CLI printed under "Needs your input" (things that cannot be detected, such as Slack channel or region). Offer to apply them with `--set KEY=VALUE --force`.

## Chain mode (`chain=<chain-id>`)

After step 4, read `.claude/templates/chains/<chain-id>.md` and write a `WORKFLOW.md` at the project root listing each step, the command that runs it (`/<category>:<name>`) and the hand-off notes between steps.

## Re-running

If the stack changes (Docker added, framework switched): `<cli> --templates-only` to restore templates if they were removed, then `/bootstrap --force`.

## Graphify (optional)

Nothing requires Graphify. If you have run `/graphify` first, generated commands point at `graphify-out/GRAPH_REPORT.md` for Core Node checks.
