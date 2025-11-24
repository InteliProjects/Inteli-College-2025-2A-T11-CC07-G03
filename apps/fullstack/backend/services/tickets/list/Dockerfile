FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build

RUN rm -rf src tsconfig.json node_modules
RUN npm ci --only=production

USER node

EXPOSE 5001

CMD ["npm", "start"]
