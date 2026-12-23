# syntax=docker/dockerfile:1

FROM node:24-bookworm-slim AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile

FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# NEXT_PUBLIC_* values are inlined at build time — pass them as build args.
# Every NEXT_PUBLIC_* the code reads must be declared here or it is silently
# dropped from the image (wrong contracts/API/gateway baked in).
ARG NEXT_PUBLIC_RPC_URL
ARG NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
ARG NEXT_PUBLIC_API_BASE_URL
ARG NEXT_PUBLIC_IPFS_GATEWAY
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_SITE_POINTER_ADDRESS
ARG NEXT_PUBLIC_WALLET_DEBUG
ARG NEXT_PUBLIC_OBS_ADDRESS
ARG NEXT_PUBLIC_WOTS_ADDRESS
ARG NEXT_PUBLIC_LOAN_ADDRESS
ARG NEXT_PUBLIC_BEE_ADDRESS
ARG NEXT_PUBLIC_POS_ADDRESS
ARG NEXT_PUBLIC_CORRAL_ADDRESS
ARG NEXT_PUBLIC_GROW_ADDRESS
ARG NEXT_PUBLIC_ISKON_ADDRESS
ARG NEXT_PUBLIC_DAC_ADDRESS
ARG NEXT_PUBLIC_FOREST_ADDRESS
ARG NEXT_PUBLIC_ANT_ADDRESS
ENV NEXT_PUBLIC_RPC_URL=$NEXT_PUBLIC_RPC_URL \
    NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=$NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID \
    NEXT_PUBLIC_API_BASE_URL=$NEXT_PUBLIC_API_BASE_URL \
    NEXT_PUBLIC_IPFS_GATEWAY=$NEXT_PUBLIC_IPFS_GATEWAY \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_SITE_POINTER_ADDRESS=$NEXT_PUBLIC_SITE_POINTER_ADDRESS \
    NEXT_PUBLIC_WALLET_DEBUG=$NEXT_PUBLIC_WALLET_DEBUG \
    NEXT_PUBLIC_OBS_ADDRESS=$NEXT_PUBLIC_OBS_ADDRESS \
    NEXT_PUBLIC_WOTS_ADDRESS=$NEXT_PUBLIC_WOTS_ADDRESS \
    NEXT_PUBLIC_LOAN_ADDRESS=$NEXT_PUBLIC_LOAN_ADDRESS \
    NEXT_PUBLIC_BEE_ADDRESS=$NEXT_PUBLIC_BEE_ADDRESS \
    NEXT_PUBLIC_POS_ADDRESS=$NEXT_PUBLIC_POS_ADDRESS \
    NEXT_PUBLIC_CORRAL_ADDRESS=$NEXT_PUBLIC_CORRAL_ADDRESS \
    NEXT_PUBLIC_GROW_ADDRESS=$NEXT_PUBLIC_GROW_ADDRESS \
    NEXT_PUBLIC_ISKON_ADDRESS=$NEXT_PUBLIC_ISKON_ADDRESS \
    NEXT_PUBLIC_DAC_ADDRESS=$NEXT_PUBLIC_DAC_ADDRESS \
    NEXT_PUBLIC_FOREST_ADDRESS=$NEXT_PUBLIC_FOREST_ADDRESS \
    NEXT_PUBLIC_ANT_ADDRESS=$NEXT_PUBLIC_ANT_ADDRESS
RUN corepack enable && pnpm build

FROM node:24-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV INDEXER_DB=/data/indexer.db
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN mkdir -p /data && chown node:node /data
# Standalone server bundle — no pnpm/corepack/network needed at startup.
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
VOLUME ["/data"]
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=300s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/status?fresh=0').then(r=>r.json()).then(j=>process.exit(j.ok&&!j.stale?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
