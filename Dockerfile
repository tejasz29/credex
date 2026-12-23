FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY public public
COPY cost.mjs engine.ts server.ts prompt.txt ./
CMD ["node","server.ts"]
