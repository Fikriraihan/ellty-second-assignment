# build client
FROM node:22-alpine AS build-client
WORKDIR /app
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# serve static files
FROM nginx:alpine
COPY --from=build-client /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
