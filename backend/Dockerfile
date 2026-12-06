FROM node:20-alpine
WORKDIR /app

# install dependencies first (cached unless package files change)
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .
RUN mkdir -p uploads logs && chown -R node:node /app
USER node

EXPOSE 8080
CMD ["node", "server.js"]
