# 7. {{CLOUD_CONTAINER_TOOL}} Compose Optimization

_Reference example for the `16-7-cloud-container-tool-compose-optimizat` section. Loaded on demand from the main file._

```yaml
# {{CLOUD_PATH_COMPOSE}}
version: '3.9'

services:
  app:
    build:
      context: .
      dockerfile: {{CLOUD_PATH_DOCKERFILE}}
      cache_from:
        - ${REGISTRY}/app:latest
        - ${REGISTRY}/app:builder
      args:
        BUILDKIT_INLINE_CACHE: 1
    image: ${REGISTRY}/app:${VERSION:-latest}
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 512M
        reservations:
          cpus: '0.5'
          memory: 256M
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    restart: unless-stopped
    
  redis:
    image: redis:7-{{CLOUD_BASE_IMAGE}}
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
    deploy:
      resources:
        limits:
          memory: 256M
    volumes:
      - type: tmpfs
        target: /data
        tmpfs:
          size: 268435456 # 256MB
          
  {{CLOUD_INGRESS}}:
    image: {{CLOUD_INGRESS}}:{{CLOUD_BASE_IMAGE}}
    volumes:
      - type: bind
        source: ./{{CLOUD_INGRESS}}.conf
        target: /etc/{{CLOUD_INGRESS}}/{{CLOUD_INGRESS}}.conf
        read_only: true
    depends_on:
      app:
        condition: service_healthy
```
