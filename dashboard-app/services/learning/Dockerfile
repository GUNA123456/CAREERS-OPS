FROM node:20-alpine
WORKDIR /app
COPY learning/package*.json ./
RUN npm install --production
COPY learning/src ./src
COPY shared ../shared
EXPOSE 4004
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4004/health || exit 1
CMD ["node", "src/app.js"]
