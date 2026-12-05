# syntax=docker/dockerfile:1

FROM node:24-bookworm-slim AS deps
WORKDIR /app
ENV HUSKY=0
COPY package.json package-lock.json ./
COPY tsconfig.json ./
COPY apps ./apps
COPY packages ./packages
COPY scripts ./scripts
RUN npm ci --no-audit --no-fund

FROM deps AS build
RUN npm run build -w @app/web

FROM deps AS prod-deps
RUN npm prune --omit=dev --no-audit --no-fund

FROM node:24-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=prod-deps /app/node_modules ./node_modules
COPY --from=prod-deps /app/package.json ./package.json
COPY tsconfig.json ./
COPY packages ./packages
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node

FROM runtime AS api
COPY --chown=node:node apps/api ./apps/api
EXPOSE 3001
CMD ["node", "apps/api/src/server.ts"]

FROM runtime AS worker
COPY --chown=node:node apps/worker ./apps/worker
CMD ["node", "apps/worker/src/index.ts"]

FROM runtime AS migrate
CMD ["node", "packages/db/src/cli.ts", "migrate"]

FROM node:24-bookworm-slim AS web
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/apps/web/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
