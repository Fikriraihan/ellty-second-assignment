FROM node:22-alpine AS build-server
WORKDIR /app
COPY server/package*.json ./
RUN npm install
COPY server/ ./
RUN npx tsc --build tsconfig.json

FROM node:22-alpine
WORKDIR /app
COPY --from=build-server /app/dist ./dist
COPY server/package*.json ./
RUN npm install --only=production
EXPOSE 5555
CMD ["node", "dist/server.js"]
