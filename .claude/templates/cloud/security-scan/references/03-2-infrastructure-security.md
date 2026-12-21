# 2. Infrastructure Security

_Reference example for the `03-2-infrastructure-security` section. Loaded on demand from the main file._

```dockerfile
# Dockerfile security scan
FROM node:14  # ISSUE: Using non-specific tag
USER root     # ISSUE: Running as root

# ISSUE: Installing packages without version pinning
RUN apt-get update && apt-get install -y curl

# ISSUE: Copying sensitive files
COPY . /app
COPY .env /app/.env  # CRITICAL: Copying secrets

# ISSUE: Not dropping privileges
CMD ["node", "server.js"]

# Secure version:
FROM node:14.17.6-alpine AS builder
RUN apk add --no-cache python3 make g++
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:14.17.6-alpine
RUN addgroup -g 1001 -S nodejs && adduser -S nodejs -u 1001
USER nodejs
WORKDIR /app
COPY --from=builder --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --chown=nodejs:nodejs . .
EXPOSE 3000
CMD ["node", "server.js"]
```
