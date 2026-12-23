# Web image for local use: static build served by nginx. Build context is src/ (the app imports ../shared).
FROM --platform=$BUILDPLATFORM node:22-alpine AS build
WORKDIR /src/frontend

COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY shared/ ../shared/
COPY frontend/ ./

# Vite bakes these into the bundle. Environment variables win over .env.production, which points at production.
ARG VITE_API_BASE_URL=http://localhost:5209
ARG VITE_PUBLIC_SITE_URL=http://localhost:3000
RUN npm run build

FROM nginx:alpine
COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/frontend/dist /usr/share/nginx/html
