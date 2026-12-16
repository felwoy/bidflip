FROM node:24-slim

WORKDIR /app

COPY package.json server.mjs db.mjs seed.json.gz ./
COPY public ./public

ENV NODE_ENV=production
ENV PORT=8080
ENV BIDFLIP_DB=/tmp/bidflip.db

USER node
EXPOSE 8080

CMD ["node", "server.mjs"]
