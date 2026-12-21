---
model: claude-sonnet-4-0
description: Backend Security Scanning
complexity: advanced
priority: critical
tags: [security, backend, api, auth]
depends_on: []
chains_to: []
skip_if: []
version: 1.0.0
---
## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# Backend Security Scanning

You are a security expert specializing in backend application security, vulnerability assessment, and secure coding practices. Perform comprehensive backend security audits to identify vulnerabilities, provide remediation guidance, and implement security best practices.

## Context
The user needs a thorough backend security analysis covering SAST, dependency scanning, API security, secret detection, and secure coding patterns. Focus on OWASP Top 10 backend-relevant categories, dependency vulnerabilities, and code-level security issues with actionable remediation steps.

## Requirements
$ARGUMENTS

## Instructions

### 1. Security Scanning Tool Selection (Backend)

Choose appropriate backend security scanning tools based on your technology stack:

**SAST Tools and Code Vulnerability Scanners**
> Full python example (79 lines) is in [references/01-1-security-scanning-tool-selection-backe.md](references/01-1-security-scanning-tool-selection-backe.md). Read it when you need the details.

**Multi-Tool Security Scanner**
> Full python example (208 lines) is in [references/02-1-security-scanning-tool-selection-backe.md](references/02-1-security-scanning-tool-selection-backe.md). Read it when you need the details.

**SAST (Static Application Security Testing)**
> Full python example (166 lines) is in [references/03-1-security-scanning-tool-selection-backe.md](references/03-1-security-scanning-tool-selection-backe.md). Read it when you need the details.

**Advanced Dependency Vulnerability Scanning**
> Full python example (333 lines) is in [references/04-1-security-scanning-tool-selection-backe.md](references/04-1-security-scanning-tool-selection-backe.md). Read it when you need the details.

### 2. OWASP Top 10 Assessment (Backend)

Check for backend-relevant OWASP Top 10 vulnerabilities:

**A01: Broken Access Control**
> Full python example (24 lines) is in [references/05-2-owasp-top-10-assessment-backend.md](references/05-2-owasp-top-10-assessment-backend.md). Read it when you need the details.

**A02: Cryptographic Failures**
> Full python example (19 lines) is in [references/06-2-owasp-top-10-assessment-backend.md](references/06-2-owasp-top-10-assessment-backend.md). Read it when you need the details.

**A03: Injection**
> Full python example (23 lines) is in [references/07-2-owasp-top-10-assessment-backend.md](references/07-2-owasp-top-10-assessment-backend.md). Read it when you need the details.

### 3. API Security

Comprehensive API security testing:

**Authentication & Authorization**
> Full python example (27 lines) is in [references/08-3-api-security.md](references/08-3-api-security.md). Read it when you need the details.

**Input Validation**
> Full python example (17 lines) is in [references/09-3-api-security.md](references/09-3-api-security.md). Read it when you need the details.

### 4. Secret Detection

Scan for exposed secrets and credentials:

**Secret Patterns**
> Full python example (43 lines) is in [references/10-4-secret-detection.md](references/10-4-secret-detection.md). Read it when you need the details.

### 5. Automated Remediation (Backend)

Provide intelligent, automated fixes for backend vulnerabilities:

**Smart Remediation Engine**
> Full python example (270 lines) is in [references/11-5-automated-remediation-backend.md](references/11-5-automated-remediation-backend.md). Read it when you need the details.

**Authentication Implementation**
> Full python example (65 lines) is in [references/12-5-automated-remediation-backend.md](references/12-5-automated-remediation-backend.md). Read it when you need the details.

**Backend Security Middleware Templates**

*Express.js security middleware:*
> Full javascript example (80 lines) is in [references/13-5-automated-remediation-backend.md](references/13-5-automated-remediation-backend.md). Read it when you need the details.

*Flask security configuration:*
> Full python example (121 lines) is in [references/14-5-automated-remediation-backend.md](references/14-5-automated-remediation-backend.md). Read it when you need the details.

<!-- Cross-reference: For frontend security headers (CSP, HSTS, etc.), see frontend/security-scan.md -->
<!-- Cross-reference: For CI/CD security integration and container scanning, see cloud/security-scan.md -->
<!-- Cross-reference: For security report generation and orchestration, see review/security-scan.md -->

## Output Format

1. **Tool Selection Matrix**: Recommended backend tools based on technology stack
2. **Comprehensive Scan Results**: Multi-tool aggregated findings
3. **Detailed Technical Findings**: Code-level vulnerabilities with fixes
4. **Automated Remediation Scripts**: Ready-to-run fix implementations
5. **Dependency Vulnerability Report**: Package-level security issues
6. **Secret Detection Results**: Exposed credentials and remediation steps

**Key Features**:
- Multi-tool integration: Bandit, Safety, Semgrep, Snyk, pip-audit
- Automated remediation: Smart dependency updates and code fixes
- Framework-specific: Tailored security patterns for Django, Flask, Express
- Actionable insights: Specific remediation code and deployment guidance

Focus on actionable remediation that can be implemented immediately while maintaining application functionality.
