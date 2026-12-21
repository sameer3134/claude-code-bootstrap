# 2. OWASP Top 10 Assessment (Frontend)

_Reference example for the `03-2-owasp-top-10-assessment-frontend` section. Loaded on demand from the main file._

```python
# XSS vulnerability patterns
xss_patterns = {
    "dom_xss": {
        "sources": [
            r"document\.URL",
            r"document\.referrer",
            r"location\.hash",
            r"location\.search",
            r"window\.name"
        ],
        "sinks": [
            r"innerHTML\s*=",
            r"outerHTML\s*=",
            r"document\.write\(",
            r"document\.writeln\(",
            r"eval\(",
            r"setTimeout\([^,]*\+",
            r"setInterval\([^,]*\+"
        ],
        "severity": "HIGH",
        "cwe": "CWE-79",
        "fix": "Sanitize all user inputs before inserting into DOM; use textContent instead of innerHTML"
    },
    "reflected_xss": {
        "patterns": [
            r"dangerouslySetInnerHTML\s*=\s*\{\s*\{",
            r"v-html\s*=",
            r"\$\(.*\)\.html\(",
            r"\.append\([^)]*\+.*\)"
        ],
        "severity": "HIGH",
        "fix": "Use framework-provided safe rendering; escape HTML entities"
    },
    "stored_xss": {
        "patterns": [
            r"\.innerHTML\s*=\s*.*\bdata\b",
            r"\.innerHTML\s*=\s*.*\bresponse\b",
            r"\.innerHTML\s*=\s*.*\bresult\b"
        ],
        "severity": "CRITICAL",
        "fix": "Always sanitize server data before rendering; use DOMPurify or equivalent"
    }
}
```
