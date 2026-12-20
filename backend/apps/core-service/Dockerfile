FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/core-service/package.json ./apps/core-service/
COPY packages/shared/package.json ./packages/shared/
RUN corepack enable && pnpm install --frozen-lockfile
COPY apps/core-service ./apps/core-service
COPY packages/shared ./packages/shared
RUN pnpm --filter @zhixiaoji/core-service build

FROM node:18-alpine AS runner
WORKDIR /app
COPY --from=builder /app/apps/core-service/dist ./dist
COPY --from=builder /app/apps/core-service/package.json ./
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 12302
CMD ["node", "dist/main.js"]
