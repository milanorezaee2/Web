# ── Stage 1: build the static SPA (Vite) ────────────────────────────────────
FROM node:20-alpine AS builder
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

ENV NODE_ENV=production

# `npm run build` writes the deployable bundle to dist/ (and prunes it to the
# cPanel layout: assets · fonts · images · videos · index.html · robots · sitemap).
RUN npm run build

# ── Stage 2: serve dist/ with nginx ─────────────────────────────────────────
FROM nginx:alpine AS runner

COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
