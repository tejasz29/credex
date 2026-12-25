FROM node:24-bookworm-slim
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY client client
COPY build.ts tsconfig.json ./
COPY public public
COPY intake.ts cost.ts engine.ts server.ts prompt.txt ./
RUN npm run build
CMD ["node","server.ts"]
