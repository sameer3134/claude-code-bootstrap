# Agent 2 — Security Review

_Reference example for the `04-agent-2-security-review` section. Loaded on demand from the main file._

```
You are doing a security review.

TARGET: $ARGUMENTS

GRAPH CONTEXT (from knowledge graphs across the repo):
[insert full content of .graphify_review_ctx.json here]

DIFF MODE: [YES if has_diff=true, NO otherwise]
If DIFF MODE is YES:
- Focus on changed_files. God nodes that are IN DIFF are highest-priority attack surface.
- Cross-layer edges IN DIFF are candidate auth boundary violations.
- Include the diff_snippet in your analysis — look for new endpoints, removed validation, changed auth logic.

Review focus (OWASP Top-10 2021):
- A01 Broken Access Control: ownership checks, cross-tenant isolation, IDOR in god nodes
- A03 Injection: SQL, path traversal, shell injection via filenames or user-supplied strings
- A04 Insecure Design: missing rate limits, size caps, unbounded inputs, concurrency issues
- A07 Auth Failures: JWT handling, token scope, session management
- A08 Integrity Failures: hash verification, missing input validation on broker/queue messages
- Info disclosure: stack traces in error responses, internal paths leaked

Output:
### Critical [HIGH] — Block Merge
[SEC-N] Title
File: path:line
OWASP category, attack vector, remediation with code snippet.

### Important [MED]
### Minor [LOW]
```
