# 6. Runtime Optimization

_Reference example for the `15-6-runtime-optimization` section. Loaded on demand from the main file._

```dockerfile
# JVM optimization example
FROM eclipse-temurin:17-jre-{{CLOUD_BASE_IMAGE}}

# JVM memory settings based on container limits
ENV JAVA_OPTS="-XX:MaxRAMPercentage=75.0 \
    -XX:InitialRAMPercentage=50.0 \
    -XX:+UseContainerSupport \
    -XX:+OptimizeStringConcat \
    -XX:+UseStringDeduplication \
    -Djava.security.egd=file:/dev/./urandom"

# {{LANGUAGE}} optimization
FROM node:18-{{CLOUD_BASE_IMAGE}}
ENV NODE_ENV=production \
    NODE_OPTIONS="--max-old-space-size=1024 --optimize-for-size"

# {{LANGUAGE}} optimization
FROM python:3.11-slim
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONOPTIMIZE=2

# {{CLOUD_INGRESS}} optimization
FROM {{CLOUD_INGRESS}}:{{CLOUD_BASE_IMAGE}}
COPY {{CLOUD_INGRESS}}-optimized.conf /etc/{{CLOUD_INGRESS}}/{{CLOUD_INGRESS}}.conf
# Enable gzip, caching, and connection pooling
```
