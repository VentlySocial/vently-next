# syntax = docker/dockerfile:1

FROM node:22-slim AS base

ARG PORT=3000

ENV NEXT_TELEMETRY_DISABLED=1

WORKDIR /app

FROM base AS dependencies

COPY package.json package-lock.json ./
RUN npm install -g npm@11.4.2
RUN npm ci

FROM base AS build

COPY --from=dependencies /app/node_modules ./node_modules
COPY . .

# Public build-time environment variables
ARG NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=$NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY

ARG NEXT_PUBLIC_IMAGES_BASE_URL
ENV NEXT_PUBLIC_IMAGES_BASE_URL=$NEXT_PUBLIC_IMAGES_BASE_URL

ARG ASSET_PREFIX
ENV ASSET_PREFIX=$ASSET_PREFIX

# Remove MONGODB_URI from build args - it will be set at runtime only
RUN npm run build

FROM base AS run

ENV NODE_ENV=production
ENV PORT=$PORT
ARG ASSET_PREFIX
ENV ASSET_PREFIX=$ASSET_PREFIX

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=build --chown=nextjs:nodejs /app/src/infrastructure/apple/passkit/assets ./assets
COPY --from=build --chown=nextjs:nodejs /app/src/infrastructure/aws/email_templates ./assets

USER nextjs

EXPOSE $PORT

ENV HOSTNAME="0.0.0.0"
CMD ["node", "server.js"]