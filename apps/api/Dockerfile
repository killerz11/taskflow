# Stage 1: Builder
FROM node:20-alpine AS builder

RUN npm install -g pnpm turbo

WORKDIR /app

# Copy workspace manifests
COPY package.json pnpm-workspace.yaml turbo.json ./
COPY apps/api/package.json ./apps/api/
COPY packages/db/package.json ./packages/db/
COPY packages/types/package.json ./packages/types/
COPY packages/config/package.json ./packages/config/

RUN pnpm install --frozen-lockfile

# Copy source
COPY apps/api ./apps/api
COPY packages/db ./packages/db
COPY packages/types ./packages/types
COPY packages/config ./packages/config

# Generate Prisma client
RUN cd packages/db && npx prisma generate

# Build
RUN cd apps/api && npx tsc

# Stage 2: Production
FROM node:20-alpine AS runner

RUN npm install -g pnpm

WORKDIR /app

COPY package.json pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/db/package.json ./packages/db/
COPY packages/types/package.json ./packages/types/
COPY packages/config/package.json ./packages/config/

RUN pnpm install --frozen-lockfile --prod

COPY --from=builder /app/apps/api/dist ./apps/api/dist
COPY --from=builder /app/packages/db/src ./packages/db/src
COPY --from=builder /app/packages/types/src ./packages/types/src
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma

# Prisma schema for migrations
COPY packages/db/prisma ./packages/db/prisma

WORKDIR /app/apps/api

EXPOSE 3001

CMD ["node", "dist/index.js"]
