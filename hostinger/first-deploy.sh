#!/bin/bash
# ═══════════════════════════════════════════════════════════
#  first-deploy.sh — نشر الباك إند على Hostinger VPS للمرة الأولى
#  شغّله مرة واحدة بس بعد ما تسأل السيرفر من الصفر
#
#  الاستخدام:
#    1. اتصل بالسيرفر: ssh root@SERVER_IP
#    2. شغّل: bash first-deploy.sh
# ═══════════════════════════════════════════════════════════

set -e

echo "═══════════════════════════════════════════"
echo "  🚀 Shater Academy — First Deployment"
echo "  Hostinger VPS Setup"
echo "═══════════════════════════════════════════"
echo ""

# ── [1] تحديث النظام ──────────────────────────────────────
echo "📦 [1/9] تحديث النظام..."
apt-get update -y && apt-get upgrade -y -q

# ── [2] تثبيت الأدوات ─────────────────────────────────────
echo "🔧 [2/9] تثبيت الأدوات الأساسية..."
apt-get install -y -q curl git nginx certbot python3-certbot-nginx ufw nano htop

# ── [3] تثبيت Docker ──────────────────────────────────────
echo "🐳 [3/9] تثبيت Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com | bash
    systemctl enable docker
    systemctl start docker
    echo "✅ Docker مثبّت"
else
    echo "✅ Docker موجود بالفعل"
fi

# ── [4] تثبيت Docker Compose ──────────────────────────────
echo "🐳 [4/9] تثبيت Docker Compose..."
if ! command -v docker-compose &> /dev/null; then
    curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" \
        -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
    echo "✅ Docker Compose مثبّت"
else
    echo "✅ Docker Compose موجود بالفعل"
fi

# ── [5] إعداد Firewall ────────────────────────────────────
echo "🔥 [5/9] إعداد Firewall..."
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw --force enable
echo "✅ Firewall جاهز"

# ── [6] Clone المشروع ─────────────────────────────────────
echo "📁 [6/9] جلب المشروع من GitHub..."
mkdir -p /app/shater-academy
cd /app/shater-academy

if [ -d ".git" ]; then
    echo "📥 تحديث الكود الموجود..."
    git pull origin main
else
    echo "⚠️  لازم تعمل git clone يدوياً:"
    echo "   cd /app/shater-academy"
    echo "   git clone https://github.com/YOUR_REPO ."
    echo ""
    echo "   بعد الـ clone، شغّل:"
    echo "   bash hostinger/first-deploy.sh"
    exit 1
fi

# ── [7] التحقق من ملف .env ────────────────────────────────
echo "🔑 [7/9] التحقق من ملف .env..."
if [ ! -f "/app/shater-academy/hostinger/.env" ]; then
    echo ""
    echo "❌ ملف .env مش موجود!"
    echo ""
    echo "   ارفع الملف بالأمر ده من جهازك:"
    echo "   scp hostinger/.env root@SERVER_IP:/app/shater-academy/hostinger/.env"
    echo ""
    echo "   أو اعمله يدوياً:"
    echo "   nano /app/shater-academy/hostinger/.env"
    echo ""
    exit 1
fi
echo "✅ ملف .env موجود"

# ── [8] إعداد Nginx ───────────────────────────────────────
echo "🌐 [8/9] إعداد Nginx..."
cp /app/shater-academy/hostinger/nginx.conf /etc/nginx/sites-available/shater-academy
ln -sf /etc/nginx/sites-available/shater-academy /etc/nginx/sites-enabled/shater-academy

# إلغاء الـ default إن وُجد
rm -f /etc/nginx/sites-enabled/default

# SSL - اطلب فقط لو مش موجود
SSL_CERT="/etc/letsencrypt/live/api.alshateracademy.com/fullchain.pem"
if [ ! -f "$SSL_CERT" ]; then
    echo ""
    echo "🔒 إعداد SSL للدومين api.alshateracademy.com..."
    echo "   ⚠️  تأكد إن DNS بيشير للسيرفر ده قبل الخطوة دي!"
    echo ""
    # شغّل certbot بشكل مؤقت بدون nginx عشان Nginx config ناقص SSL ها
    certbot certonly --standalone -d api.alshateracademy.com --non-interactive --agree-tos -m furryai160@gmail.com
    echo "✅ SSL جاهز"
fi

nginx -t && systemctl enable nginx && systemctl restart nginx
echo "✅ Nginx جاهز"

# ── [9] تشغيل الباك إند ───────────────────────────────────
echo "🚀 [9/9] تشغيل الباك إند بـ Docker..."
COMPOSE_FILE="/app/shater-academy/hostinger/docker-compose.yml"
docker-compose -f $COMPOSE_FILE build
docker-compose -f $COMPOSE_FILE up -d

echo ""
echo "⏳ انتظار تشغيل الباك إند (45 ثانية)..."
sleep 45

# التحقق النهائي
echo ""
if curl -sf http://localhost:4000/health > /dev/null 2>&1; then
    echo "═══════════════════════════════════════════"
    echo "  ✅ النشر اكتمل بنجاح!"
    echo "  🌐 https://api.alshateracademy.com"
    echo "═══════════════════════════════════════════"
else
    echo "⚠️  الباك إند لسه بيشتغل، شيل اللوجز:"
    docker-compose -f $COMPOSE_FILE logs --tail=100
fi

echo ""
echo "📋 أوامر مفيدة:"
echo "  لوجز:   docker-compose -f $COMPOSE_FILE logs -f"
echo "  حالة:   docker-compose -f $COMPOSE_FILE ps"
echo "  ريستارت: docker-compose -f $COMPOSE_FILE restart backend"
echo "  واتساب QR: curl https://api.alshateracademy.com/whatsapp/qr"
echo ""
