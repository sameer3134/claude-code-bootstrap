# Complete Container-First Development Workflow

_Reference example for the `24-complete-container-first-development-wor` section. Loaded on demand from the main file._

```dockerfile
# {{CLOUD_PATH_DOCKERFILE}}.frontend - Generated from /frontend-optimize + /docker-optimize
# Multi-stage build for {{FE_FRAMEWORK}}/{{FE_FRAMEWORK}} applications
FROM node:18-{{CLOUD_BASE_IMAGE}} AS base

# Set environment variables
ENV NODE_ENV=production \
    NPM_CONFIG_CACHE=/tmp/.npm

# Stage 1: Dependencies
FROM base AS dependencies
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies with optimization
RUN npm ci --only=production --silent

# Stage 2: Build application
FROM base AS build
WORKDIR /app

# Copy dependencies
COPY --from=dependencies /app/node_modules ./node_modules

# Copy source code
COPY . .

# Build application with optimizations from /frontend-optimize
RUN npm run build

# Run security audit
RUN npm audit --audit-level high --production

# Stage 3: Security scanning
FROM build AS security-scan

# Install security scanning tools
RUN npm install -g retire snyk

# Run security scans
RUN retire --outputformat json --outputpath /tmp/retire-report.json || true
RUN snyk test --json > /tmp/snyk-report.json || true

# Stage 4: Production server
FROM {{CLOUD_INGRESS}}:{{CLOUD_BASE_IMAGE}} AS production

# Install security updates
RUN apk update && apk upgrade && apk add --no-cache dumb-init

# Create non-root user
RUN addgroup -g 1001 www && adduser -D -u 1001 -G www www

# Copy built application
COPY --from=build --chown=www:www /app/dist /usr/share/{{CLOUD_INGRESS}}/html

# Copy security reports
COPY --from=security-scan /tmp/*-report.json /var/log/security/

# Copy optimized {{CLOUD_INGRESS}} configuration
COPY {{CLOUD_INGRESS}}.conf /etc/{{CLOUD_INGRESS}}/{{CLOUD_INGRESS}}.conf

# Configure proper file permissions
RUN chown -R www:www /usr/share/{{CLOUD_INGRESS}}/html
RUN chmod -R 755 /usr/share/{{CLOUD_INGRESS}}/html

# Use non-root user
USER www

# Health check for frontend
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:80/ || exit 1

EXPOSE 80

# Use dumb-init for proper signal handling
ENTRYPOINT ["dumb-init", "--"]
CMD ["{{CLOUD_INGRESS}}", "-g", "daemon off;"]
```
