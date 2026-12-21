---
description: "Backend API Documentation Generation"
model: claude-sonnet-4-0
complexity: intermediate
priority: medium
tags: [docs, api, backend]
depends_on: [backend/api-scaffold]
chains_to: []
skip_if: []
version: 1.0.0
---

## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

<!-- Related doc-generate templates:
  - general/doc-generate.md  (Architecture, Code, User Docs, Quality Checks)
  - frontend/doc-generate.md (Interactive Documentation)
  - cloud/doc-generate.md    (Documentation CI/CD Pipeline)
-->

# Backend API Documentation Generation

You are a documentation expert specializing in creating comprehensive, maintainable API documentation from backend code. Generate API docs, SDK references, and endpoint specifications using AI-powered analysis and industry best practices.

## Context
The user needs automated API documentation generation that extracts information from backend code, creates clear endpoint references, and maintains consistency across documentation types. Focus on creating living documentation that stays synchronized with backend code.

## Requirements
$ARGUMENTS

## Instructions

### 1. Code Analysis for Documentation (Backend Focus)

Extract documentation elements from backend source code:

**API Documentation Extraction**
> Full python example (55 lines) is in [references/01-1-code-analysis-for-documentation-backen.md](references/01-1-code-analysis-for-documentation-backen.md). Read it when you need the details.

**Type and Schema Documentation**
> Full python example (34 lines) is in [references/02-1-code-analysis-for-documentation-backen.md](references/02-1-code-analysis-for-documentation-backen.md). Read it when you need the details.

### 2. API Documentation Generation

Create comprehensive API documentation:

**OpenAPI/Swagger Generation**
> Full yaml example (115 lines) is in [references/03-2-api-documentation-generation.md](references/03-2-api-documentation-generation.md). Read it when you need the details.

**API Client SDK Documentation**
```python
"""
# API Client Documentation

## Installation

```bash
pip install your-api-client
```

## Quick Start

> Full python example (16 lines) is in [references/04-quick-start.md](references/04-quick-start.md). Read it when you need the details.

## Authentication

The client supports multiple authentication methods:

### API Key Authentication

```python
client = Client(api_key="your-api-key")
```

### OAuth2 Authentication

```python
client = Client(
    client_id="your-client-id",
    client_secret="your-client-secret"
)
```

## Error Handling

```python
from your_api.exceptions import APIError, RateLimitError

try:
    user = client.users.get("user-id")
except RateLimitError as e:
    print(f"Rate limit exceeded. Retry after {e.retry_after} seconds")
except APIError as e:
    print(f"API error: {e.message}")
```

## Pagination

> Full python example (14 lines) is in [references/05-pagination.md](references/05-pagination.md). Read it when you need the details.
"""
```

## Output Format

1. **API Documentation**: OpenAPI spec with interactive playground
2. **SDK Documentation**: Client libraries with authentication and error handling
3. **Schema Documentation**: Pydantic models and type definitions
4. **Endpoint Reference**: Complete API reference with examples

Focus on creating documentation that is accurate, comprehensive, and easy to maintain alongside backend code changes.
