# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS workspace
WORKDIR /nyxo
ENV HUSKY=0
RUN corepack enable
COPY . .
RUN --mount=type=cache,target=/pnpm-store \
    pnpm install --frozen-lockfile --store-dir=/pnpm-store

FROM workspace AS api
RUN pnpm --filter @nyxo/api... --if-present run build
CMD ["sh", "-c", "pnpm db:migrate && pnpm db:seed && exec node apps/api/dist/infra/main.js"]

FROM workspace AS web-build
ARG NEXT_PUBLIC_API_URL=http://localhost:8888
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
RUN pnpm --filter @nyxo/web... --if-present run build

FROM node:24-bookworm-slim AS web
WORKDIR /nyxo
ENV HOSTNAME=0.0.0.0 PORT=3000
COPY --from=web-build /nyxo/apps/web/.next/standalone ./
COPY --from=web-build /nyxo/apps/web/.next/static ./apps/web/.next/static
USER node
CMD ["node", "apps/web/server.js"]
