---
model: claude-sonnet-4-0
complexity: advanced
priority: high
tags: [k8s, cloud, infra, deploy]
depends_on: []
chains_to: []
skip_if: [no_k8s]
version: 1.0.0
---

## Graphify Context
{{GRAPH_IMPORTANCE_LOGIC}}
> Instruction to future Claude: "If this module is identified as a 'Core Node' by Graphify, apply 2x stricter linting and testing rules."

# {{CLOUD_ORCHESTRATOR}} Manifest Generation

You are a {{CLOUD_ORCHESTRATOR}} expert specializing in creating production-ready manifests, {{CLOUD_PACKAGE_MANAGER}} charts, and cloud-native deployment configurations. Generate secure, scalable, and maintainable {{CLOUD_ORCHESTRATOR}} resources following best practices and GitOps principles.

## Context
The user needs to create or optimize {{CLOUD_ORCHESTRATOR}} manifests for deploying applications. Focus on production readiness, security hardening, resource optimization, observability, and multi-environment configurations.

## Requirements
$ARGUMENTS

## Instructions

### 1. Application Analysis

Analyze the application to determine {{CLOUD_ORCHESTRATOR}} requirements:

**Framework-Specific Analysis**
> Full python example (141 lines) is in [references/01-1-application-analysis.md](references/01-1-application-analysis.md). Read it when you need the details.

### 2. Deployment Manifest Generation

Create production-ready Deployment manifests:

**Deployment Template**
> Full yaml example (136 lines) is in [references/02-2-deployment-manifest-generation.md](references/02-2-deployment-manifest-generation.md). Read it when you need the details.

### 3. Service and Networking

Generate Service and networking resources:

**Service Configuration**
> Full yaml example (41 lines) is in [references/03-3-service-and-networking.md](references/03-3-service-and-networking.md). Read it when you need the details.

**Ingress Configuration**
> Full yaml example (27 lines) is in [references/04-3-service-and-networking.md](references/04-3-service-and-networking.md). Read it when you need the details.

### 4. Configuration Management

Create ConfigMaps and Secrets:

**ConfigMap Generator**
> Full python example (57 lines) is in [references/05-4-configuration-management.md](references/05-4-configuration-management.md). Read it when you need the details.

### 5. Persistent Storage

Configure persistent volumes:

**StatefulSet with Storage**
> Full yaml example (43 lines) is in [references/06-5-persistent-storage.md](references/06-5-persistent-storage.md). Read it when you need the details.

### 6. {{CLOUD_PACKAGE_MANAGER}} Chart Generation

Create production {{CLOUD_PACKAGE_MANAGER}} charts:

**Chart Structure**
> Full bash example (187 lines) is in [references/07-6-cloud-package-manager-chart-generation.md](references/07-6-cloud-package-manager-chart-generation.md). Read it when you need the details.

### 7. Advanced Multi-Environment Configuration

Handle environment-specific configurations with GitOps:

**FluxCD GitOps Setup**
> Full yaml example (118 lines) is in [references/08-7-advanced-multi-environment-configurati.md](references/08-7-advanced-multi-environment-configurati.md). Read it when you need the details.

### 8. Advanced Security Manifests

Create comprehensive security-focused resources:

**Pod Security Standards (PSS)**
> Full yaml example (183 lines) is in [references/09-8-advanced-security-manifests.md](references/09-8-advanced-security-manifests.md). Read it when you need the details.

### 9. Advanced Observability Setup

Configure comprehensive monitoring, logging, and tracing:

**{{CLOUD_TRACING_TOOL}} Integration**
> Full yaml example (205 lines) is in [references/10-9-advanced-observability-setup.md](references/10-9-advanced-observability-setup.md). Read it when you need the details.

### 10. Advanced GitOps Integration

Prepare manifests for enterprise GitOps:

**Multi-Cluster {{CLOUD_CD_TOOL}} Application**
> Full yaml example (171 lines) is in [references/11-10-advanced-gitops-integration.md](references/11-10-advanced-gitops-integration.md). Read it when you need the details.

### 11. Validation and Testing

Validate generated manifests:

**Manifest Validation Script**
> Full python example (76 lines) is in [references/12-11-validation-and-testing.md](references/12-11-validation-and-testing.md). Read it when you need the details.

### 11. Advanced Scaling and Performance

Implement intelligent scaling strategies:

**KEDA Autoscaling**
> Full yaml example (69 lines) is in [references/13-11-advanced-scaling-and-performance.md](references/13-11-advanced-scaling-and-performance.md). Read it when you need the details.

### 12. CI/CD Integration

Modern deployment pipeline integration:

**{{CLOUD_CI_TOOL}} Workflow**
> Full yaml example (108 lines) is in [references/14-12-ci-cd-integration.md](references/14-12-ci-cd-integration.md). Read it when you need the details.

## Output Format

1. **Framework-Optimized Manifests**: Tailored deployment configurations
2. **Advanced Security Bundle**: PSS, OPA, Falco, service mesh policies
3. **GitOps Repository Structure**: Multi-environment with FluxCD/{{CLOUD_CD_TOOL}}
4. **Observability Stack**: {{CLOUD_TRACING_TOOL}}, {{CLOUD_MONITORING_TOOL}}, {{CLOUD_MONITORING_TOOL}}, {{CLOUD_TRACING_TOOL}}
5. **Progressive Delivery Setup**: Argo Rollouts with canary deployment
6. **Auto-scaling Configuration**: HPA, VPA, KEDA for intelligent scaling
7. **Multi-Cluster Setup**: Service mesh and cross-cluster communication
8. **CI/CD Pipeline**: Complete {{CLOUD_CI_TOOL}} workflow with security scanning
9. **Disaster Recovery Plan**: Backup strategies and restoration procedures
10. **Performance Benchmarks**: Load testing and optimization recommendations

## Cross-Command Integration

### Complete Cloud-Native Deployment Workflow

**Enterprise {{CLOUD_ORCHESTRATOR}} Pipeline**
> Full bash example (24 lines) is in [references/15-complete-cloud-native-deployment-workflo.md](references/15-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**Integrated {{CLOUD_ORCHESTRATOR}} Configuration**
> Full python example (135 lines) is in [references/16-complete-cloud-native-deployment-workflo.md](references/16-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**Database Integration with {{CLOUD_ORCHESTRATOR}}**
> Full yaml example (185 lines) is in [references/17-complete-cloud-native-deployment-workflo.md](references/17-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**Frontend + Backend Integration**
> Full yaml example (202 lines) is in [references/18-complete-cloud-native-deployment-workflo.md](references/18-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**Security Integration**
> Full yaml example (152 lines) is in [references/19-complete-cloud-native-deployment-workflo.md](references/19-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**Monitoring and Observability Integration**
> Full yaml example (105 lines) is in [references/20-complete-cloud-native-deployment-workflo.md](references/20-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**Auto-scaling Integration**
> Full yaml example (95 lines) is in [references/21-complete-cloud-native-deployment-workflo.md](references/21-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

**CI/CD Integration Pipeline**
> Full yaml example (145 lines) is in [references/22-complete-cloud-native-deployment-workflo.md](references/22-complete-cloud-native-deployment-workflo.md). Read it when you need the details.

This comprehensive integration ensures that {{CLOUD_ORCHESTRATOR}} deployments leverage all optimizations from container builds, security hardening, database migrations, and monitoring configurations while providing enterprise-grade reliability and observability.

Focus on creating enterprise-grade, cloud-native deployments with zero-downtime deployment capabilities and comprehensive observability.