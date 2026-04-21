FROM node:20-alpine
WORKDIR /app
COPY applications/package*.json ./
RUN npm install --production
COPY applications/src ./src
COPY shared ../shared
EXPOSE 4002
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:4002/health || exit 1
CMD ["node", "src/app.js"]
