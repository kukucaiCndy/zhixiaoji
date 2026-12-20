FROM node:18-alpine AS builder

WORKDIR /app

COPY pnpm-lock.yaml ./
COPY package.json ./
COPY pnpm-workspace.yaml ./
COPY tsconfig.base.json ./

COPY apps/auth-service/ ./apps/auth-service/
COPY packages/shared/ ./packages/shared/

RUN npm install -g pnpm@8
RUN pnpm install --frozen-lockfile
RUN pnpm --filter @zhixiaoji/auth-service build

FROM node:18-alpine

WORKDIR /app

COPY --from=builder /app/apps/auth-service/dist ./dist
COPY --from=builder /app/apps/auth-service/package.json ./
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 12301

CMD ["node", "dist/main.js"]
