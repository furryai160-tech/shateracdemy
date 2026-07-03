#!/bin/bash
# ═══════════════════════════════════════════════════════════
#  setup-server.sh — إعداد سيرفر Hostinger VPS من الصفر
#  شغّل هذا السكريبت مرة واحدة بس على السيرفر الجديد
#  الأمر: bash setup-server.sh
# ═══════════════════════════════════════════════════════════

set -e  # وقّف لو حصل أي خطأ

echo "🚀 بدء إعداد سيرفر Shater Academy..."

# ─── 1. تحديث النظام ──────────────────────────────────────
echo "📦 تحديث النظام..."
apt-get update -y && apt-get upgrade -y

# ─── 2. تثبيت الأدوات الأساسية ───────────────────────────
echo "🔧 تثبيت الأدوات..."
apt-get install -y \
    curl \
    git \
    nginx \
    certbot \
    python3-certbot-nginx \
    ufw \
    htop \
    nano

# ─── 3. تثبيت Docker ─────────────────────────────────────
echo "🐳 تثبيت Docker..."
curl -fsSL https://get.docker.com | bash
systemctl enable docker
systemctl start docker

# ─── 4. تثبيت Docker Compose ─────────────────────────────
echo "🐳 تثبيت Docker Compose..."
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
    -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# ─── 5. إعداد الـ Firewall ────────────────────────────────
echo "🔥 إعداد Firewall..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable

# ─── 6. إنشاء مجلد المشروع ───────────────────────────────
echo "📁 إنشاء مجلد المشروع..."
mkdir -p /app/shater-academy
mkdir -p /app/shater-academy/hostinger

echo ""
echo "✅ إعداد السيرفر اكتمل!"
echo ""
echo "📋 الخطوات التالية:"
echo "  1. ارفع ملف .env على السيرفر"
echo "  2. ارفع ملفات المشروع"
echo "  3. شغّل: bash deploy.sh"
echo ""
