# Step 4 — Consolidate

_Reference example for the `06-step-4-consolidate` section. Loaded on demand from the main file._

```markdown
# Graph-Guided Code Review — $ARGUMENTS

## Review Scope
- Mode: [DIFF-SCOPED | FULL CODEBASE]
- Changed files reviewed: N  (if diff mode)
- Graphs used: [list service names]
- Graph stats: [node/edge counts per service]
- God nodes in diff: [list if any]

---

## Critical — Block Merge
[Merged, deduplicated, ranked by blast radius — god-node issues first]

## Important — Fix Before Ship

## Minor — Nice to Fix

## Positive Findings

---

## Deduplication Log
[Issues flagged by multiple agents — note which ones]

## Summary Table
| Category     | Critical | Important | Minor |
|--------------|----------|-----------|-------|
| Architecture |    N     |     N     |   N   |
| Security     |    N     |     N     |   N   |
| Code Quality |    N     |     N     |   N   |

Do not merge until all Critical items are resolved.
```
