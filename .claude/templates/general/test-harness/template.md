---
description: "Test Data Management & Orchestration"
model: claude-sonnet-4-0
---
## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# Test Data Management & Orchestration

This is the shared orchestration template for the test harness. It covers test data factories, cross-command integration patterns, and end-to-end workflow validation that span backend, frontend, and cloud concerns. For domain-specific test implementations, see the related templates listed at the bottom.

## Requirements
$ARGUMENTS

## Instructions

### Test Data Management

**Test Data Factories**
> Full python example (62 lines) is in [references/01-test-data-management.md](references/01-test-data-management.md). Read it when you need the details.

## Cross-Command Integration

### Complete Development Workflow Integration

**API Development + Testing Pipeline**
> Full bash example (22 lines) is in [references/02-complete-development-workflow-integratio.md](references/02-complete-development-workflow-integratio.md). Read it when you need the details.

**Test-Driven Development Workflow**
> Full python example (31 lines) is in [references/03-complete-development-workflow-integratio.md](references/03-complete-development-workflow-integratio.md). Read it when you need the details.

**Database + Testing Integration**
> Full python example (27 lines) is in [references/04-complete-development-workflow-integratio.md](references/04-complete-development-workflow-integratio.md). Read it when you need the details.

**Frontend + Backend Integration Testing**
> Full javascript example (32 lines) is in [references/05-complete-development-workflow-integratio.md](references/05-complete-development-workflow-integratio.md). Read it when you need the details.

**{{CLOUD_ORCHESTRATOR}} + Testing Integration**
> Full yaml example (31 lines) is in [references/06-complete-development-workflow-integratio.md](references/06-complete-development-workflow-integratio.md). Read it when you need the details.

**CI/CD Integration Example**
> Full yaml example (49 lines) is in [references/07-complete-development-workflow-integratio.md](references/07-complete-development-workflow-integratio.md). Read it when you need the details.

**Configuration Sharing Between Commands**
> Full json example (29 lines) is in [references/08-complete-development-workflow-integratio.md](references/08-complete-development-workflow-integratio.md). Read it when you need the details.

**Shared Test Utilities**
> Full python example (46 lines) is in [references/09-complete-development-workflow-integratio.md](references/09-complete-development-workflow-integratio.md). Read it when you need the details.

**End-to-End Workflow Example**
> Full python example (41 lines) is in [references/10-complete-development-workflow-integratio.md](references/10-complete-development-workflow-integratio.md). Read it when you need the details.

This integration approach ensures all generated code works together seamlessly and provides comprehensive validation across the entire application stack.

## Validation Checklist

- [ ] Testing framework selected based on technology stack
- [ ] Unit tests cover core business logic
- [ ] Integration tests validate component interactions
- [ ] End-to-end tests verify user workflows
- [ ] Performance tests establish baselines
- [ ] Security tests validate security controls
- [ ] Property-based tests explore edge cases
- [ ] Contract tests ensure API compatibility
- [ ] Mutation tests validate test quality
- [ ] CI/CD pipeline includes all test types
- [ ] Test coverage meets minimum thresholds
- [ ] Test data management strategy implemented
- [ ] Test environment properly configured

Focus on creating a comprehensive testing strategy that ensures code quality, performance, and security while maintaining fast feedback loops and reliable test execution.

## Related Templates

- **backend/test-harness.md** - Python/Go/Java testing: unit, integration, e2e, performance, security, and contract tests
- **frontend/test-harness.md** - JavaScript/TypeScript testing: Jest, Playwright, property-based testing with fast-check
- **cloud/test-harness.md** - CI/CD pipeline configuration: GitHub Actions workflows, mutation testing, contract test publishing
