# Complete Container-First Development Workflow

_Reference example for the `20-complete-container-first-development-wor` section. Loaded on demand from the main file._

```bash
# 1. Generate containerized API scaffolding
/api-scaffold
framework: "fastapi"
deployment_target: "kubernetes"
containerization: true
monitoring: true

# 2. Optimize containers for production
/docker-optimize
optimization_level: "production"
security_hardening: true
multi_stage_build: true

# 3. Security scan container images
/security-scan
scan_types: ["container", "dockerfile", "runtime"]
image_name: "app:optimized"
generate_sbom: true

# 4. Generate {{CLOUD_ORCHESTRATOR}} manifests for optimized containers
/{{CLOUD_ORCHESTRATOR}}-manifest
container_security: "strict"
resource_optimization: true
horizontal_scaling: true
```
