FROM node:20-slim

# ─── تثبيت Chromium + المكتبات اللازمة ────────────────────
RUN apt-get update --fix-missing && apt-get install -y \
  chromium \
  ca-certificates \
  fonts-liberation \
  libnss3 \
  libnspr4 \
  libatk1.0-0 \
  libatk-bridge2.0-0 \
  libcups2 \
  libdrm2 \
  libxkbcommon0 \
  libxcomposite1 \
  libxdamage1 \
  libxfixes3 \
  libxrandr2 \
  libgbm1 \
  libpango-1.0-0 \
  libcairo2 \
  libasound2 \
  git \
  openssh-client \
  --no-install-recommends \
  && rm -rf /var/lib/apt/lists/*

# Force git to use HTTPS instead of SSH for GitHub
RUN git config --global url."https://github.com/".insteadOf ssh://git@github.com/


# ─── متغيرات البيئة ───────────────────────────────────────
ENV PUPPETEER_SKIP_DOWNLOAD=true
ENV PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium

# ─── تثبيت PM2 ─────────────────────────────────────────────
RUN npm install -g pm2 --no-audit --no-fund

WORKDIR /app

# ─── نسخ package.json أولاً (cache layer) ──────────────────
COPY backend/package.json ./

# ─── تثبيت الـ dependencies ───────────────────────────────
RUN npm install --no-audit --no-fund --prefer-offline --ignore-scripts

# ─── نسخ الـ prisma schema ─────────────────────────────────
COPY backend/prisma ./prisma/

# ─── نسخ الكود والـ config ─────────────────────────────────
COPY backend/src ./src/
COPY backend/tsconfig.json ./
COPY backend/tsconfig.build.json ./
COPY backend/nest-cli.json ./

# ─── نسخ ملف PM2 ───────────────────────────────────────────
COPY backend/ecosystem.config.js ./

# ─── توليد Prisma Client ────────────────────────────────────
RUN npx prisma generate

# ─── بناء الـ TypeScript ─────────────────────────────────────
RUN npx nest build

# ─── مجلدات ضرورية ─────────────────────────────────────────
RUN mkdir -p /app/.wwebjs_auth /app/uploads/receipts /app/logs

ENV NODE_ENV=production
ENV NODE_OPTIONS="--max-old-space-size=512"
EXPOSE 4000

CMD ["sh", "-c", "npx prisma db push --accept-data-loss && pm2-runtime ecosystem.config.js"]
