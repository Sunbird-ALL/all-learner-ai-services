# syntax=docker/dockerfile:1

# ---------- Build stage: install all deps and compile TypeScript ----------
FROM node:24-bookworm-slim AS build

WORKDIR /app

# Install dependencies (incl. dev deps needed for `nest build`).
# `npm install` rather than `npm ci`: the committed package-lock.json is out of
# sync with package.json, which makes `npm ci` fail. Switch to `npm ci` once the
# lockfile is regenerated.
COPY package.json package-lock.json ./
RUN npm install --no-audit --no-fund

# Compile the app into /app/dist
COPY nest-cli.json tsconfig.json tsconfig.build.json ./
COPY src ./src
RUN npm run build

# Keep only production dependencies for the runtime image
RUN npm prune --omit=dev && npm cache clean --force


# ---------- Runtime stage: compiled app + production deps only ----------
FROM node:24-bookworm-slim AS runtime

# tini forwards SIGTERM/SIGINT to node so the cluster master and its workers shut down cleanly
RUN apt-get update && apt-get install -y --no-install-recommends tini && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production \
    PORT=3001

WORKDIR /app

COPY --from=build --chown=node:node /app/package.json ./package.json
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist

# Run as the unprivileged user that ships with the node image
USER node

EXPOSE 3001

# Liveness check against the lightweight /ping route (no DB dependency)
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3001)+'/ping').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["/usr/bin/tini", "--"]

# Production start (compiled JS, no watch mode). Worker count follows the
# container CPU limit; override with WEB_CONCURRENCY if needed.
CMD ["node", "dist/main"]
