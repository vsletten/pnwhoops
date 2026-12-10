FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && ./node_modules/.bin/esbuild src/scripts/sync.ts --bundle --platform=node --format=cjs --outfile=sync.cjs && ./node_modules/.bin/esbuild src/scripts/sponsors.ts --bundle --platform=node --format=cjs --outfile=sponsors.cjs

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3457
ENV HOSTNAME="0.0.0.0"

RUN mkdir -p /app/data && chown -R node:node /app

COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/sync.cjs ./sync.cjs
COPY --from=builder --chown=node:node /app/sponsors.cjs ./sponsors.cjs

USER node
EXPOSE 3457
CMD ["node", "server.js"]
