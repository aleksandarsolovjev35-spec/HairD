# syntax=docker/dockerfile:1

# --- Сборка ---
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# --- Применение миграций (разовый контейнер перед стартом приложения) ---
FROM node:22-alpine AS migrator
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/tsconfig.json ./tsconfig.json
COPY --from=builder /app/drizzle ./drizzle
COPY --from=builder /app/scripts ./scripts
USER node
CMD ["node_modules/.bin/tsx", "scripts/migrate.ts"]

# --- Запуск ---
FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

# В standalone-сборке уже есть всё нужное для запуска сервера.
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

# Секреты в образ не попадают: DATABASE_URL передаётся при запуске.
RUN rm -f .env .env.production

EXPOSE 3000
USER node
CMD ["node", "server.js"]
