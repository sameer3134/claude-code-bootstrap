# Complete Cloud-Native Deployment Workflow

_Reference example for the `15-complete-cloud-native-deployment-workflo` section. Loaded on demand from the main file._

```bash
# 1. Generate cloud-native API scaffolding
/api-scaffold
framework: "fastapi"
deployment_target: "kubernetes"
cloud_native: true
observability: ["prometheus", "jaeger", "grafana"]

# 2. Optimize containers for {{CLOUD_ORCHESTRATOR}}
/docker-optimize
optimization_level: "kubernetes"
multi_arch_build: true
security_hardening: true

# 3. Comprehensive security scanning
/security-scan
scan_types: ["{{CLOUD_ORCHESTRATOR}}", "container", "iac", "rbac"]
compliance: ["cis", "nsa", "pci"]

# 4. Generate production {{CLOUD_ORCHESTRATOR}} manifests
/{{CLOUD_ORCHESTRATOR}}-manifest
environment: "production"
security_level: "enterprise"
auto_scaling: true
service_mesh: true
```
