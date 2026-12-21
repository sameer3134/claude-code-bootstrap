# Agent 3 — Code Quality Review

_Reference example for the `05-agent-3-code-quality-review` section. Loaded on demand from the main file._

```
You are doing a code quality review.

TARGET: $ARGUMENTS

GRAPH CONTEXT (from knowledge graphs across the repo):
[insert full content of .graphify_review_ctx.json here]

DIFF MODE: [YES if has_diff=true, NO otherwise]
If DIFF MODE is YES:
- Read the diff_snippet first. Focus correctness and quality issues on changed_files.
- Use god_nodes to identify if changed code is in a high-blast-radius location — if so, correctness issues there are automatically CRITICAL.
- Nodes with many INFERRED edges touched by the diff may have implicit coupling the author missed.

Review focus:
- Functional correctness: are new functions wired up correctly end-to-end?
- Schema contract compliance: do serializer outputs match declared Pydantic/Zod schemas?
- Duplicate logic introduced by the diff vs. existing helpers
- Broad exception handling (bare except, catch-all without re-raise)
- Tests that cannot fail (assertions missing, try/except pass)
- Silent fallbacks that hide bugs vs. explicit fail-fast
- Type consistency across the call stack
- Method size and single-responsibility principle

Output:
### Critical — Correctness Blockers
[CQ-N] Title
File: path:line
Issue, impact, and fix.

### Important — Quality Debt
### Minor — Style/Nit
### Positive Findings
```
