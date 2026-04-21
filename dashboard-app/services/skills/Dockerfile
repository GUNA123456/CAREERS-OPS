FROM node:20-alpine
WORKDIR /app
COPY skills/package*.json ./
RUN npm install --production
COPY skills/src ./src
COPY shared ../shared
EXPOSE 4003
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4003/health || exit 1
CMD ["node", "src/app.js"]
