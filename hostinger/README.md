# ═══════════════════════════════════════════════════════════
#  دليل النشر الكامل — Hostinger VPS
#  مشروع: Shater Academy Backend
# ═══════════════════════════════════════════════════════════

## الملفات الموجودة في هذا المجلد:

| الملف | الوظيفة |
|---|---|
| `setup-server.sh` | إعداد السيرفر من الصفر (مرة واحدة فقط) |
| `docker-compose.yml` | تشغيل الباك إند على VPS |
| `nginx.conf` | إعداد Nginx والـ SSL |
| `deploy.sh` | تحديث الكود (كل مرة تعمل تحديث) |
| `.env.template` | قالب متغيرات البيئة |

---

## الخطوات بالترتيب:

### 1. اشتري السيرفر
- Hostinger KVM 1
- Ubuntu 24.04 LTS
- احفظ الـ IP والباسورد

### 2. اتصل بالسيرفر
```bash
ssh root@YOUR_SERVER_IP
```

### 3. شغّل سكريبت الإعداد
```bash
curl -o setup.sh https://raw.githubusercontent.com/YOUR_REPO/main/hostinger/setup-server.sh
bash setup.sh
```

### 4. ارفع المشروع على السيرفر
```bash
cd /app/shater-academy
git clone https://github.com/YOUR_REPO .
```

### 5. اعمل ملف .env
```bash
cp hostinger/.env.template hostinger/.env
nano hostinger/.env   # ← افتح وعدّل القيم من Railway
```

### 6. اعمل SSL للدومين
```bash
certbot --nginx -d api.alshateracademy.com
```

### 7. شغّل الباك إند
```bash
bash hostinger/deploy.sh
```

### 8. اعمل Scan للـ WhatsApp QR
```bash
# افتح في المتصفح:
https://api.alshateracademy.com/whatsapp/qr
```

---

## للتحديث مستقبلاً:
```bash
bash /app/shater-academy/hostinger/deploy.sh
```

---

## أوامر مفيدة:
```bash
# مشاهدة السجلات
docker-compose -f /app/shater-academy/hostinger/docker-compose.yml logs -f

# إعادة تشغيل الباك إند فقط
docker-compose -f /app/shater-academy/hostinger/docker-compose.yml restart backend

# حالة الخدمات
docker-compose -f /app/shater-academy/hostinger/docker-compose.yml ps

# استهلاك الموارد
docker stats
```
