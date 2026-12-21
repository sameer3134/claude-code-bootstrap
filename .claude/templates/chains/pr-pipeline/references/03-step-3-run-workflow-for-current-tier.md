# Step 3: Run Workflow for Current Tier

_Reference example for the `03-step-3-run-workflow-for-current-tier` section. Loaded on demand from the main file._

```javascript
export const meta = {
  name: 'pr-full-pipeline',
  description: 'Plan, implement, review, and raise draft PRs for multiple worktrees in parallel',
  phases: [
    { title: 'Plan',      detail: 'Follow pr-plan-create skill in worktree' },
    { title: 'Implement', detail: 'Follow pr-implement skill in worktree' },
    { title: 'Review',    detail: 'Follow pr-review skill: correctness, security, layer compliance' },
    { title: 'Raise',     detail: 'Follow pr-raise skill: generate PR body and open draft PR' },
  ],
}

// args = array of PR objects with pre-resolved absolute file paths and skillsDir

const REVIEW_SCHEMA = {
  type: 'object',
  properties: {
    verdict:        { type: 'string', enum: ['PASS', 'NEEDS_WORK', 'FAIL'] },
    criticalCount:  { type: 'number' },
    importantCount: { type: 'number' },
    reviewFilePath: { type: 'string' },
  },
  required: ['verdict', 'reviewFilePath'],
}

const RAISE_SCHEMA = {
  type: 'object',
  properties: {
    prUrl:   { type: 'string' },
    skipped: { type: 'boolean' },
    reason:  { type: 'string' },
  },
  required: [],
}

const results = await pipeline(
  args,

  // ── Stage 1: Plan ─────────────────────────────────────────
  (pr) => agent(
    `Read the file at ${pr.skillsDir}/pr-plan-create.md and follow its instructions exactly.

    Runtime context for this run — use these values directly, skip all discovery grep commands in the skill:
    - Working directory: ${pr.worktreePath} — run all bash commands as: bash -c "cd ${pr.worktreePath} && <command>"
    - PR_ID: ${pr.prId}
    - Branch: ${pr.branch}
    - PR map CSV:    ${pr.prMapCsv}
    - Tasks CSV:     ${pr.tasksCsv}
    - PRD/spec:      ${pr.prdFile}
    - CLAUDE.md:     ${pr.worktreePath}/CLAUDE.md
    - Architecture:  ${pr.archFile}
    - Progress:      ${pr.progressFile}
    - Issues:        ${pr.issuesFile}
    - Glossary:      ${pr.glossaryFile}
    - Plan output:   ${pr.worktreePath}/thoughts/shared/plans/

    NEVER ask for confirmation. Apply conservative defaults and log every automated decision in ## Assumptions.
    Return the absolute path to the written plan file.`,
    { label: `plan:${pr.prId}`, phase: 'Plan', model: 'sonnet' }
  ),

  // ── Stage 2: Implement ────────────────────────────────────
  (planPath, pr) => agent(
    `Read the file at ${pr.skillsDir}/pr-implement.md and follow its instructions exactly.

    Runtime context for this run:
    - Working directory: ${pr.worktreePath} — run all bash commands as: bash -c "cd ${pr.worktreePath} && <command>"
    - Plan file: ${planPath}
    - CLAUDE.md: ${pr.worktreePath}/CLAUDE.md

    NEVER ask for confirmation. Implement each task in plan order, run acceptance criteria after each task, fix failures before proceeding.
    Return a summary of tasks completed and checks passed.`,
    { label: `implement:${pr.prId}`, phase: 'Implement', model: 'haiku' }
  ),

  // ── Stage 3: Review ───────────────────────────────────────
  (_, pr) => agent(
    `Read the file at ${pr.skillsDir}/pr-review.md and follow its instructions exactly.

    Runtime context for this run:
    - Working directory: ${pr.worktreePath} — run all bash commands as: bash -c "cd ${pr.worktreePath} && <command>"
    - Branch: ${pr.branch}
    - Plan file: ${pr.worktreePath}/thoughts/shared/plans/ (match branch ${pr.branch})
    - Review output: ${pr.worktreePath}/thoughts/shared/reviews/${pr.slug}-review.md
    - PR map CSV: ${pr.prMapCsv}

    NEVER ask for confirmation.
    Return verdict (PASS / NEEDS_WORK / FAIL) and the absolute review file path as structured output.`,
    { label: `review:${pr.prId}`, phase: 'Review', schema: REVIEW_SCHEMA, model: 'sonnet' }
  ),

  // ── Stage 4: Raise draft PR ───────────────────────────────
  (review, pr) => {
    if (review && review.verdict === 'FAIL') {
      log(`${pr.prId}: skipping raise — FAIL (${review.criticalCount} critical findings)`)
      return Promise.resolve({ skipped: true, reason: `FAIL — ${review.criticalCount} critical findings` })
    }
    return agent(
      `Read the file at ${pr.skillsDir}/pr-raise.md and follow its instructions exactly.

      Runtime context for this run:
      - Working directory: ${pr.worktreePath} — run all bash commands as: bash -c "cd ${pr.worktreePath} && <command>"
      - Branch: ${pr.branch}
      - Base: ${pr.base}
      - PR_ID: ${pr.prId}
      - Title: ${pr.title}
      - Review file: ${review ? review.reviewFilePath : ''}
      - Review verdict: ${review ? review.verdict : 'N/A'}
      - PR map CSV: ${pr.prMapCsv}
      - PR body output: ${pr.worktreePath}/thoughts/shared/prs/${pr.prId}-${pr.slug}.md

      NEVER ask for confirmation. All values are pre-resolved — use them directly.
      Return the PR URL, or { skipped: true, reason: "..." } if gh is unavailable.`,
      { label: `raise:${pr.prId}`, phase: 'Raise', schema: RAISE_SCHEMA, model: 'haiku' }
    )
  }
)

return results
```
