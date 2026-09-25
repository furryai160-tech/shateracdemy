#!/bin/bash
# ═══════════════════════════════════════════════════════════
#  deploy.sh — نشر/تحديث الباك إند على Hostinger VPS
#  الأمر: bash deploy.sh
# ═══════════════════════════════════════════════════════════

set -e

APP_DIR="/app/shater-academy"
COMPOSE_FILE="$APP_DIR/hostinger/docker-compose.yml"

echo "🚀 بدء نشر Shater Academy Backend..."
echo "⏰ $(date)"

# ─── 1. مزامنة أحدث كود بالقوة من GitHub ────────────────────
echo ""
echo "📥 سحب أحدث كود ومزامنة Git..."
cd $APP_DIR
git fetch origin main
git reset --hard origin/main
git clean -fd

# ─── 2. تنظيف كاش وجلسة الواتساب القديمة لتهيئة Baileys ────
echo ""
echo "🧹 تنظيف جلسة Chromium القديمة..."
rm -rf /app/.wwebjs_auth/* 2>/dev/null || true

# ─── 3. نسخ nginx config ──────────────────────────────────
echo ""
echo "🔧 تحديث Nginx config..."
if [ -f "$APP_DIR/hostinger/nginx.conf" ]; then
    cp $APP_DIR/hostinger/nginx.conf /etc/nginx/sites-available/shater-academy
    ln -sf /etc/nginx/sites-available/shater-academy /etc/nginx/sites-enabled/shater-academy
    nginx -t && systemctl reload nginx || true
    echo "✅ Nginx محدّث"
fi

# ─── 4. بناء وتشغيل الـ Docker ───────────────────────────
echo ""
echo "🔨 بناء الـ Docker Image (بدون متصفح مع Baileys)..."
cd $APP_DIR/hostinger

if command -v docker-compose &> /dev/null; then
    docker-compose -f $COMPOSE_FILE build --no-cache
    echo ""
    echo "🔄 تشغيل الحاوية..."
    docker-compose -f $COMPOSE_FILE up -d --force-recreate
else
    docker compose -f $COMPOSE_FILE build --no-cache
    echo ""
    echo "🔄 تشغيل الحاوية..."
    docker compose -f $COMPOSE_FILE up -d --force-recreate
fi

# ─── 5. انتظر حتى يشتغل الباك إند ────────────────────────
echo ""
echo "⏳ انتظار تشغيل الباك إند (20 ثانية)..."
sleep 20

# ─── 6. تحقق من الحالة ───────────────────────────────────
echo ""
echo "🏥 حالة الخدمات:"
if command -v docker-compose &> /dev/null; then
    docker-compose -f $COMPOSE_FILE ps
else
    docker compose -f $COMPOSE_FILE ps
fi

# ─── 7. تنظيف الـ Images القديمة ─────────────────────────
docker image prune -f || true

echo ""
echo "✅ النشر اكتمل بنجاح!"
echo "🌐 افتح الآن في المتصفح: https://api.alshateracademy.com/whatsapp/qr"
