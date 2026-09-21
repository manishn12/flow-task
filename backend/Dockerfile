FROM node:20-alpine AS builder

WORKDIR /backend

COPY package*.json .
COPY tsconfig.json .

# RUN npm ci --omit=dev
RUN npm ci
COPY src ./src

RUN npm run build

FROM node:20-alpine AS runner

COPY package*.json .
COPY --from=builder /backend/dist ./dist

RUN npm ci --omit=dev

CMD ["node", "dist/index.js"]


# docker run -p 8000:8000 --env-file .env flow-task-backend
# docker build -t flow-task-backend .