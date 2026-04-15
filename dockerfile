# Сборка клиента
FROM node:18-alpine AS client-builder
WORKDIR /app/client
COPY client/package*.json ./
RUN npm install
COPY client/ ./
RUN npm run build

# Сборка сервера
FROM node:18-alpine
WORKDIR /app

# Копируем сервер
COPY server/package*.json ./server/
RUN cd server && npm install
COPY server/ ./server/

# Копируем собранный клиент в папку статики сервера
COPY --from=client-builder /app/client/build ./server/public

WORKDIR /app/server
EXPOSE 5000
CMD ["node", "app.js"]