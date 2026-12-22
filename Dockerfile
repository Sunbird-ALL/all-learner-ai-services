# ---------- Build stage: install all deps and compile TypeScript ----------
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --ignore-scripts

COPY tsconfig.json tsconfig.build.json nest-cli.json ./
COPY src ./src
RUN npm run build

# ---------- Runtime stage: production deps + compiled JS only ----------
FROM node:22-alpine

ENV NODE_ENV=production
# Default port; docker-compose and deployments can override it
ENV PORT=3001
WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force \
  # The app runs with plain `node`; drop the package managers bundled in the base image
  # (npm, corepack, yarn). Their own dependencies carry HIGH/CRITICAL CVEs in image scans.
  && rm -rf /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/corepack /opt/yarn-* \
     /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /usr/local/bin/yarn /usr/local/bin/yarnpkg /root/.npm

COPY --from=build /app/dist ./dist

# Run as the unprivileged "node" user that ships with the official image
USER node

EXPOSE 3001

# busybox wget (built into alpine) is much lighter than starting a second node process
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT}/ping" || exit 1

CMD ["node", "dist/main"]
