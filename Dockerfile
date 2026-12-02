# Production image (Heroku): builds the React app and serves it from the Node API.
FROM node:20-alpine AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm install
COPY frontend ./
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production STATIC_DIR=/app/public
COPY backend/package*.json ./
RUN npm install --omit=dev
COPY backend ./
COPY --from=web /web/dist ./public
CMD ["node", "src/server.js"]
