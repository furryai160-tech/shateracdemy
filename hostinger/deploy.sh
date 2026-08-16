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

# ─── 1. سحب أحدث كود من GitHub ───────────────────────────
echo ""
echo "📥 سحب أحدث كود..."
cd $APP_DIR
git pull origin main

# ─── 2. نسخ nginx config ──────────────────────────────────
echo ""
echo "🔧 تحديث Nginx config..."
cp $APP_DIR/hostinger/nginx.conf /etc/nginx/sites-available/shater-academy
ln -sf /etc/nginx/sites-available/shater-academy /etc/nginx/sites-enabled/shater-academy

# اختبار وإعادة تشغيل Nginx
nginx -t && systemctl reload nginx
echo "✅ Nginx محدّث"

# ─── 3. بناء وتشغيل الـ Docker ───────────────────────────
echo ""
echo "🔨 بناء الـ Docker Image..."
docker-compose -f $COMPOSE_FILE build --no-cache

echo ""
echo "🔄 إعادة تشغيل الخدمات..."
docker-compose -f $COMPOSE_FILE up -d

# ─── 4. انتظر حتى يشتغل الباك إند ────────────────────────
echo ""
echo "⏳ انتظار تشغيل الباك إند (30 ثانية)..."
sleep 30

# ─── 5. تحقق من الحالة ───────────────────────────────────
echo ""
echo "🏥 حالة الخدمات:"
docker-compose -f $COMPOSE_FILE ps

# ─── 6. اختبار الـ API ───────────────────────────────────
echo ""
echo "🔍 اختبار الـ API..."
if curl -sf http://localhost:4000/health > /dev/null 2>&1; then
    echo "✅ الباك إند شغّال بنجاح!"
    echo "🌐 متاح على: https://api.alshateracademy.com"
else
    echo "⚠️  الباك إند لسه بيشتغل — شيل اللوجز:"
    docker-compose -f $COMPOSE_FILE logs --tail=50 backend
fi

# ─── 7. تنظيف الـ Images القديمة ─────────────────────────
echo ""
echo "🧹 تنظيف Docker images القديمة..."
docker image prune -f

echo ""
echo "✅ النشر اكتمل!"
echo "📊 للوجز: docker-compose -f $COMPOSE_FILE logs -f"
echo "🔍 Health: curl https://api.alshateracademy.com/health"
echo ""
