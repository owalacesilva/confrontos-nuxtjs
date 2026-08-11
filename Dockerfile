# syntax=docker/dockerfile:1

# ── Base ─────────────────────────────────────────────────────────────────────
FROM node:22-alpine AS base
WORKDIR /app
ENV PNPM_HOME=/pnpm
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

# ── Dependencies ─────────────────────────────────────────────────────────────
# Installs EVERY dependency, dev included: the build, the type check, the unit
# tests and the dev server all need devDependencies. NODE_ENV is deliberately
# left unset here — setting it to production would make pnpm skip devDeps.
#
# `--ignore-scripts` skips the `postinstall` (`nuxt prepare`), which needs the
# application sources that are only copied in the next stage.
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts

# ── Development / tooling ────────────────────────────────────────────────────
# Sources plus the full dependency tree: this is the image that runs the dev
# server, the type check and the Jest suite inside the container.
FROM deps AS development
COPY . .
RUN pnpm run postinstall
ENV NODE_ENV=development
ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3000
EXPOSE 3000
CMD ["pnpm", "dev", "--host", "0.0.0.0"]

# ── Build ────────────────────────────────────────────────────────────────────
FROM development AS build
ENV NODE_ENV=production
RUN pnpm build

# ── Runtime ──────────────────────────────────────────────────────────────────
# The Nitro output is self-contained, so the production image ships no
# node_modules and runs as an unprivileged user.
FROM base AS runtime
ENV NODE_ENV=production
ENV NUXT_HOST=0.0.0.0
ENV NUXT_PORT=3000
COPY --from=build --chown=node:node /app/.output ./.output
USER node
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
