# Agent 1 — Architecture Review

_Reference example for the `03-agent-1-architecture-review` section. Loaded on demand from the main file._

```
You are doing an architecture review.

TARGET: $ARGUMENTS

GRAPH CONTEXT (from knowledge graphs across the repo):
[insert full content of .graphify_review_ctx.json here]

DIFF MODE: [YES if has_diff=true, NO otherwise]
If DIFF MODE is YES:
- The changed_files list is your PRIMARY focus. Flag issues in changed files as CRITICAL or IMPORTANT.
- Use god_nodes and cross_layer_edges to understand blast radius of the changes.
- If a changed file touches a god node, call that out explicitly — high blast radius change.
- Still report architecture violations found outside the diff as MINOR unless they're directly triggered by the diff.

Review focus:
- Layer dependency direction (services should not call api/, infrastructure should not import domain)
- Whether any cross_layer_edges in the diff represent new violations or pre-existing ones
- Service/module boundary violations — any tight coupling introduced by the diff
- God-object anti-patterns — does the diff make any god node even more connected?
- Hardcoded conditionals (if/elif chains) that belong in a registry/dispatcher
- Missing abstractions, duplicate logic, dead code paths

Output:
### Critical — Block Merge
[ARCH-N] Title
File: path:line
Issue and exact fix.

### Important — Fix Before Ship
### Minor — Nice to Fix
### Positive Findings
```
