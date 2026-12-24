# syntax=docker/dockerfile:1.7
FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000
COPY . .
EXPOSE 3000
USER node
CMD ["node", "server/index.js"]
