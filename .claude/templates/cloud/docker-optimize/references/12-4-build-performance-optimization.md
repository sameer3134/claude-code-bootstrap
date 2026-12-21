# 4. Build Performance Optimization

_Reference example for the `12-4-build-performance-optimization` section. Loaded on demand from the main file._

```dockerfile
# Optimize build cache
FROM node:18-{{CLOUD_BASE_IMAGE}}

WORKDIR /app

# Copy package files first (changes less frequently)
COPY package*.json ./

# Install dependencies (cached if package files haven't changed)
RUN npm ci --only=production

# Copy source code (changes frequently)
COPY . .

# Build application
RUN npm run build

# Use BuildKit cache mounts
FROM node:18-{{CLOUD_BASE_IMAGE}} AS builder
WORKDIR /app

# Mount cache for package manager
RUN --mount=type=cache,target=/root/.npm \
    npm ci --only=production

# Mount cache for build artifacts
RUN --mount=type=cache,target=/app/.cache \
    npm run build
```
