---
description: "Frontend Testing Framework - JavaScript/TypeScript"
model: claude-sonnet-4-0
complexity: advanced
priority: critical
tags: ["testing", "frontend", "components"]
depends_on: []
chains_to: []
skip_if: ["no_frontend"]
version: 1.0.0

---
## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# Frontend Test Harness Generator

You are a testing expert specializing in creating comprehensive, maintainable, and efficient test suites for frontend applications. Design testing frameworks that cover unit, integration, end-to-end, and property-based testing with industry best practices for JavaScript and TypeScript.

## Context
The user needs a complete frontend testing strategy and implementation. Focus on creating a robust testing pyramid with appropriate tools, patterns, and automation that ensures code quality and reliability.

## Requirements
$ARGUMENTS

## Instructions

### 1. Testing Framework Selection (Frontend)

Choose appropriate testing frameworks based on frontend technology stack:

**Framework Selection Matrix**
> Full python example (17 lines) is in [references/01-1-testing-framework-selection-frontend.md](references/01-1-testing-framework-selection-frontend.md). Read it when you need the details.

### 2. JavaScript/TypeScript Testing Implementation

Complete JavaScript testing framework with Jest and Playwright:

**Jest Configuration**
> Full javascript example (56 lines) is in [references/02-2-javascript-typescript-testing-implemen.md](references/02-2-javascript-typescript-testing-implemen.md). Read it when you need the details.

**Unit Testing with Jest**
> Full typescript example (146 lines) is in [references/03-2-javascript-typescript-testing-implemen.md](references/03-2-javascript-typescript-testing-implemen.md). Read it when you need the details.

**Property-Based Testing with fast-check**
> Full typescript example (59 lines) is in [references/04-2-javascript-typescript-testing-implemen.md](references/04-2-javascript-typescript-testing-implemen.md). Read it when you need the details.

## Related Templates

<!-- For backend (Python/Go/Java) testing, see: backend/test-harness.md -->
<!-- For CI/CD test integration, see: cloud/test-harness.md -->
<!-- For test data management and cross-command orchestration, see: general/test-harness.md -->
