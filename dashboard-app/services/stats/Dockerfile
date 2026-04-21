FROM node:20-alpine
WORKDIR /app
COPY stats/package*.json ./
RUN npm install --production
COPY stats/src ./src
COPY shared ../shared
EXPOSE 4005
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4005/health || exit 1
CMD ["node", "src/app.js"]
