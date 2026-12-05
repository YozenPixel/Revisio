# syntax=docker/dockerfile:1

# --- Build -----------------------------------------------------------------
# Bun installe et compile ; le client Prisma est généré depuis la variante
# PostgreSQL du schéma (voir scripts/make-postgres-schema.mjs).
FROM oven/bun:1 AS build
WORKDIR /app

COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

COPY . .
RUN bun scripts/make-postgres-schema.mjs \
 && DATABASE_URL="postgresql://build:build@localhost:5432/build" bunx prisma generate --schema prisma/schema.postgres.prisma \
 && bun run build

# --- Runtime ---------------------------------------------------------------
# Node exécute le JavaScript compilé ; Prisma a besoin d'OpenSSL.
FROM node:22-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV HOST=0.0.0.0

RUN apt-get update \
 && apt-get install -y --no-install-recommends openssl \
 && rm -rf /var/lib/apt/lists/*

# Bun n'exécute pas le serveur (Node le fait), mais la commande de release
# `bun run db:pg:deploy` en a besoin dans le conteneur.
COPY --from=build /usr/local/bin/bun /usr/local/bin/bun

COPY --from=build /app/package.json /app/bun.lock ./
# node_modules inclut volontairement les dépendances de développement : la
# commande de release (`bun run db:pg:deploy`) a besoin de la CLI Prisma et de
# tsx pour semer l'année. Ne pas élaguer sans revoir ce point.
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
COPY --from=build /app/scripts ./scripts

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e 'const port = process.env.PORT || 3000; fetch("http://127.0.0.1:" + port + "/api/health").then((r) => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))'

CMD ["node", "dist/server.js"]
