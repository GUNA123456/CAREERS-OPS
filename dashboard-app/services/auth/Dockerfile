# Build context: services/ (parent dir)
FROM node:20-alpine
WORKDIR /app
COPY auth/package*.json ./
RUN npm install --production
COPY auth/src ./src
COPY shared ../shared
EXPOSE 4001
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4001/health || exit 1
CMD ["node", "src/app.js"]
