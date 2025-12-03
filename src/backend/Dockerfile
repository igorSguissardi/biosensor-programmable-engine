# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY src/backend/package*.json ./

RUN npm ci

COPY src/backend/prisma ./prisma

RUN npx prisma generate --schema=prisma/schema.prisma

COPY src/backend/ .

# Copy TOYA documentation from artefatos folder
COPY artefatos/documentacao-linguagem.md ./artefatos/documentacao-linguagem.md

RUN npm run build

FROM node:20-alpine AS production

WORKDIR /app

COPY src/backend/package*.json ./

RUN npm ci --only=production && npm cache clean --force

COPY src/backend/prisma ./prisma

RUN npx prisma generate --schema=prisma/schema.prisma

COPY --from=builder /app/dist ./dist

# Copy TOYA documentation for runtime
COPY --from=builder /app/artefatos ./artefatos

EXPOSE 3000

CMD ["npm", "run", "start:prod"]
