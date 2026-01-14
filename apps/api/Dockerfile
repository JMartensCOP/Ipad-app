FROM node:20-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat wget
WORKDIR /app

# Copy root package files
COPY package.json package-lock.json* ./
COPY turbo.json ./

# Copy workspace package files
COPY apps/api/package.json ./apps/api/
COPY packages/config/package.json ./packages/config/

# Install dependencies
RUN npm ci

# Copy Prisma schema
COPY apps/api/prisma ./apps/api/prisma
COPY prisma ./prisma

# Generate Prisma Client
WORKDIR /app/apps/api
RUN npx prisma generate

# Build the application
FROM base AS builder
WORKDIR /app

# Copy dependencies (in npm workspaces, all node_modules are in root)
COPY --from=deps /app/node_modules ./node_modules

# Copy source code
COPY apps/api ./apps/api
COPY packages ./packages
COPY package.json package-lock.json* ./
COPY turbo.json ./
# tsconfig.json is not needed at root level, each app has its own

WORKDIR /app/apps/api
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production

# Install OpenSSL and libc6-compat for Prisma
RUN apk add --no-cache openssl libc6-compat

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nestjs

# Copy built application
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/dist ./dist
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/package.json ./package.json
COPY --from=builder --chown=nestjs:nodejs /app/apps/api/prisma ./prisma
COPY --from=builder --chown=nestjs:nodejs /app/node_modules ./node_modules

# Copy entrypoint script
COPY apps/api/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh && chown nestjs:nodejs ./docker-entrypoint.sh

USER nestjs

EXPOSE 3001

ENV PORT=3001

ENTRYPOINT ["./docker-entrypoint.sh"]
CMD ["node", "dist/src/main.js"]

