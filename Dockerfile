FROM node:22-slim
WORKDIR /app
RUN apt-get update && apt-get install -y python3 make g++ && rm -rf /var/lib/apt/lists/*
COPY package*.json ./
RUN npm ci --omit=dev && npm rebuild sqlite3 --build-from-source
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "server.js"]
