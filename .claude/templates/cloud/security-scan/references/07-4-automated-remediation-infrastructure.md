# 4. Automated Remediation (Infrastructure)

_Reference example for the `07-4-automated-remediation-infrastructure` section. Loaded on demand from the main file._

```dockerfile
# Dockerfile.secure - Generated with security hardening
# Multi-stage build with security hardening
FROM python:3.11-slim-bookworm AS base

# Security: Create non-root user
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Security: Update packages and remove package manager cache
RUN apt-get update && \
    apt-get upgrade -y && \
    apt-get install -y --no-install-recommends \
        # Only essential packages
        ca-certificates \
        && rm -rf /var/lib/apt/lists/*

# Security: Set work directory with proper permissions
WORKDIR /app
RUN chown appuser:appuser /app

# Install Python dependencies with security checks
COPY requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt && \
    # Security scan dependencies during build
    pip-audit --format=json --output=/tmp/pip-audit.json && \
    safety check --json --output=/tmp/safety.json

# Copy application code
COPY --chown=appuser:appuser . .

# Security: Remove any secrets or sensitive files
RUN find . -name "*.key" -delete && \
    find . -name "*.pem" -delete && \
    find . -name ".env*" -delete

# Security: Switch to non-root user
USER appuser

# Security: Read-only filesystem, no new privileges
# These will be enforced at runtime via {{CLOUD_ORCHESTRATOR}} security context

EXPOSE 8000

# Health check for container security monitoring
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD python -c "import requests; requests.get('http://localhost:8000/health')"

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```
