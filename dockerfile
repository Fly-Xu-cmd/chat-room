# ---- 依赖阶段 ----
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# ---- 运行阶段 ----
FROM node:20-alpine
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
EXPOSE 30001
ENV NODE_ENV=development
CMD ["node", "app.js"]