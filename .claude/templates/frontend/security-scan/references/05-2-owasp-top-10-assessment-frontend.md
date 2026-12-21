# 2. OWASP Top 10 Assessment (Frontend)

_Reference example for the `05-2-owasp-top-10-assessment-frontend` section. Loaded on demand from the main file._

```python
# Clickjacking vulnerability checks
clickjacking_issues = {
    "missing_x_frame_options": {
        "check": "Response header X-Frame-Options missing",
        "severity": "HIGH",
        "fix": "Set X-Frame-Options: DENY or SAMEORIGIN"
    },
    "missing_csp_frame_ancestors": {
        "check": "CSP frame-ancestors directive missing",
        "severity": "HIGH",
        "fix": "Add Content-Security-Policy: frame-ancestors 'self'"
    },
    "iframe_sandbox_missing": {
        "patterns": [
            r"<iframe\s+(?!.*sandbox)[^>]*>"
        ],
        "severity": "MEDIUM",
        "description": "iframes without sandbox attribute",
        "fix": "Add sandbox attribute to all iframes"
    }
}
```
