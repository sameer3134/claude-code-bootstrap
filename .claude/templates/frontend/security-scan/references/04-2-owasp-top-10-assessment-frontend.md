# 2. OWASP Top 10 Assessment (Frontend)

_Reference example for the `04-2-owasp-top-10-assessment-frontend` section. Loaded on demand from the main file._

```python
# CSRF vulnerability patterns
csrf_issues = {
    "missing_csrf_tokens": {
        "patterns": [
            r"<form\s+[^>]*method=[\"']POST[\"'][^>]*>(?!.*csrf)",
            r"fetch\([^)]*method:\s*[\"']POST[\"'][^)]*(?!.*csrf)"
        ],
        "severity": "HIGH",
        "description": "POST requests without CSRF token protection",
        "fix": "Include CSRF tokens in all state-changing requests"
    },
    "cors_misconfiguration": {
        "patterns": [
            r"Access-Control-Allow-Origin:\s*\*",
            r"origin:\s*[\"']\*[\"']"
        ],
        "severity": "HIGH",
        "description": "Wildcard CORS allows any origin",
        "fix": "Restrict allowed origins to trusted domains"
    },
    "same_site_cookie_missing": {
        "patterns": [
            r"document\.cookie\s*=\s*(?!.*SameSite)",
            r"Set-Cookie:(?!.*SameSite)"
        ],
        "severity": "MEDIUM",
        "description": "Cookies without SameSite attribute",
        "fix": "Set SameSite=Strict or SameSite=Lax on all cookies"
    }
}
```
