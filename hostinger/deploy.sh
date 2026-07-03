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

# ─── 2. بناء وتشغيل الـ Docker ───────────────────────────
echo ""
echo "🔨 بناء الـ Docker Image..."
docker-compose -f $COMPOSE_FILE build --no-cache

echo ""
echo "🔄 إعادة تشغيل الخدمات..."
docker-compose -f $COMPOSE_FILE up -d

# ─── 3. انتظر حتى يشتغل الباك إند ────────────────────────
echo ""
echo "⏳ انتظار تشغيل الباك إند..."
sleep 15

# ─── 4. تحقق من الحالة ───────────────────────────────────
echo ""
echo "🏥 التحقق من حالة الخدمات:"
docker-compose -f $COMPOSE_FILE ps

# ─── 5. اختبار الـ API ───────────────────────────────────
echo ""
echo "🔍 اختبار الـ API..."
if curl -sf http://localhost:4000/health > /dev/null 2>&1; then
    echo "✅ الباك إند شغّال بنجاح!"
else
    echo "⚠️  الباك إند لسه بيشتغل - انتظر 30 ثانية وتحقق يدوياً"
fi

# ─── 6. تنظيف الـ Images القديمة ─────────────────────────
echo ""
echo "🧹 تنظيف Docker images القديمة..."
docker image prune -f

echo ""
echo "✅ النشر اكتمل!"
echo "📊 لمتابعة السجلات: docker-compose -f $COMPOSE_FILE logs -f"
echo ""
