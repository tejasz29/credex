FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY public public
COPY cost.ts engine.ts server.ts prompt.txt ./
CMD ["node","server.ts"]
