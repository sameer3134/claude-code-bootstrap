---
model: claude-sonnet-4-6
---

Graph-guided multi-agent code review using pre-built graphify knowledge graphs discovered across the repository.

[Extended thinking: This command discovers all graphify-out/graph.json files in any subdirectory, merges their god nodes and cross-layer context, and passes it to parallel review agents. If the argument is a diff/patch file or git diff output, changed files are extracted first — review agents then focus on those files and their graph neighbours, not the whole codebase. This gives reviewers pre-computed blast-radius and architecture context before reading a single line.]

## Step 1 — Parse diff (if provided)

Check whether `$ARGUMENTS` looks like a diff source: a `.diff` or `.patch` file path, a git branch/commit range (e.g. `main..HEAD`), or the word `diff`/`HEAD`/`staged`. If it does, extract the list of changed files now — this list will scope every review agent.

> Full powershell example (37 lines) is in [references/01-step-1-parse-diff-if-provided.md](references/01-step-1-parse-diff-if-provided.md). Read it when you need the details.

If `changed_files` is non-empty, every review agent below must **prioritize those files and their immediate graph neighbours** — flag issues in changed files as higher severity than background findings.

---

## Step 2 — Discover and load all graphs

Do NOT assume a graph at the root. Search for every `graphify-out/graph.json` under the working directory, load them all, and combine their god nodes and cross-layer edges into unified context.

> Full powershell example (110 lines) is in [references/02-step-2-discover-and-load-all-graphs.md](references/02-step-2-discover-and-load-all-graphs.md). Read it when you need the details.

If the script prints `ERROR: No graphify graphs found`, stop and tell the user which paths to run `/graphify` on first. Do not proceed.

Read `.graphify_review_ctx.json` — this is your graph context. Pass it verbatim to all three agents below.

---

## Step 3 — Dispatch review agents (all three in parallel)

Run all three agents in a **single message** (one Agent tool call each). Pass the graph context and diff info as part of each prompt.

### Agent 1 — Architecture Review

> Full text example (31 lines) is in [references/03-agent-1-architecture-review.md](references/03-agent-1-architecture-review.md). Read it when you need the details.

### Agent 2 — Security Review

> Full text example (29 lines) is in [references/04-agent-2-security-review.md](references/04-agent-2-security-review.md). Read it when you need the details.

### Agent 3 — Code Quality Review

> Full text example (32 lines) is in [references/05-agent-3-code-quality-review.md](references/05-agent-3-code-quality-review.md). Read it when you need the details.

---

## Step 4 — Consolidate

After all three agents return, deduplicate (same file:line + same root cause = one entry) and produce:

> Full markdown example (33 lines) is in [references/06-step-4-consolidate.md](references/06-step-4-consolidate.md). Read it when you need the details.

**Deduplication rule**: same file:line + same root cause → keep the more detailed finding, note "also flagged by [agent]".

**Blast-radius ranking rule**: issues in god nodes or nodes with cross-layer edges rank above same-severity issues elsewhere.

---

## Cleanup

```powershell
Remove-Item -ErrorAction SilentlyContinue .graphify_review_diff.json, .graphify_review_ctx.json
```
