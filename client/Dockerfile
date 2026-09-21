FROM node:20-alpine AS builder

WORKDIR /app
COPY package*.json .
RUN npm ci
COPY . .

ARG VITE_APP_URL
ARG VITE_MARKETING_URL
ARG VITE_API_BASE_URL
ARG VITE_BACKEND_URL

ENV VITE_APP_URL=$VITE_APP_URL
ENV VITE_MARKETING_URL=$VITE_MARKETING_URL
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL
ENV VITE_BACKEND_URL=$VITE_BACKEND_URL

RUN npm run build


FROM nginx:alpine AS runner

COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80