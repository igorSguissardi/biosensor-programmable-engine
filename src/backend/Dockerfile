# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY prisma ./prisma

RUN npx prisma generate --schema=prisma/postgres/schema.prisma
RUN npx prisma generate --schema=prisma/mongo/schema.prisma

COPY . .

RUN npm run build

FROM node:20-alpine AS production

WORKDIR /app

COPY package*.json ./

RUN npm ci --only=production && npm cache clean --force

COPY prisma ./prisma

RUN npx prisma generate --schema=prisma/postgres/schema.prisma
RUN npx prisma generate --schema=prisma/mongo/schema.prisma

COPY --from=builder /app/dist ./dist

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
