# Torch Grab — Production Node.js 24 LTS Container Image (Railway / Fly.io / VPS / Render)
FROM node:24-slim

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev || npm install --omit=dev

COPY . .
RUN node scripts/build_netlify_release.js --in-place

ENV NODE_ENV=production \
    PORT=3030 \
    MYRO_DATA_DIR=/var/data \
    MYRO_TESTING_MODE=false \
    DEVELOPMENT_EMAIL_VERIFICATION_BYPASS=false \
    EMAIL_SANDBOX_MODE=false

RUN mkdir -p /var/data/private_receipts
VOLUME ["/var/data"]

EXPOSE 3030
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3030) + '/api/health').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server.js"]
