# 4a. Print the tier summary

_Reference example for the `04-4a-print-the-tier-summary` section. Loaded on demand from the main file._

```
──────────────────────────────────────────────────────────────────
Tier <N> complete

  PR-1  base: main  ✓ plan  ✓ impl  ✓ PASS  ✓ https://github.com/.../pull/42
  PR-2  base: main  ✓ plan  ✓ impl  ✗ FAIL  ✗ skipped — 2 critical findings

Pushed to remote:  PR-1 ✓   PR-2 ✗ (raise skipped)
Next tier:         Tier 1 — PR-3, PR-4  (both depend on PR-1)
Deferred:          PR-5 — depends on PR-2 (raise skipped, branch not on remote)
──────────────────────────────────────────────────────────────────
Proceed to Tier 1? You can:
  • Press Enter (or say "yes") to proceed with defaults
  • Override a base branch:   PR-3:base=feat/some-branch
  • Skip a PR in next tier:   skip=PR-4
  • Override base for all:    --base=<branch>
  • Stop here:                stop
```
