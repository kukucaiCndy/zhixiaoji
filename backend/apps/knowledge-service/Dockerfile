FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/knowledge-service/package.json ./apps/knowledge-service/
COPY packages/shared/package.json ./packages/shared/
RUN corepack enable && pnpm install --frozen-lockfile
COPY apps/knowledge-service ./apps/knowledge-service
COPY packages/shared ./packages/shared
RUN pnpm --filter @zhixiaoji/knowledge-service build

FROM node:18-alpine AS runner
WORKDIR /app
COPY --from=builder /app/apps/knowledge-service/dist ./dist
COPY --from=builder /app/apps/knowledge-service/package.json ./
COPY --from=builder /app/node_modules ./node_modules
EXPOSE 12303
CMD ["node", "dist/main.js"]
