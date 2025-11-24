# Stage 1: build
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN npm run build

# Stage 2: produção - apenas disponibiliza os arquivos
FROM busybox

WORKDIR /build

# Copia os arquivos estáticos gerados
COPY --from=builder /app/out .

# Script que substitui a URL da API
COPY replace-api-url.sh /replace-api-url.sh
RUN chmod +x /replace-api-url.sh

CMD ["/replace-api-url.sh"]

