# 🎓 نظام الحضور بالباركود - أكاديمية الشاطر

## 📦 مكونات النظام

### 1. 🖥️ تطبيق الديسك توب (Electron)
**المسار:** `desktop-app/`

**الوظيفة:** يعرض باركود QR يتجدد كل 10 ثواني، المدرس يفتحه على الكمبيوتر.

**تشغيل التطبيق:**
```bash
cd desktop-app
npm install
npm start
```

**بناء ملف .exe:**
```bash
cd desktop-app
npm run build
# الملف هيتحفظ في desktop-app/dist/
```

**الاستخدام:**
1. افتح البرنامج
2. ادخل رقم موبايلك وباسوردك (كمدرس)
3. سيظهر باركود كبير يتجدد كل 10 ثواني تلقائياً
4. اعرض الشاشة للطلاب ليصوروها بالموبايل

---

### 2. 📱 تطبيق الموبايل (Expo - React Native)
**المسار:** `expo-app/`

**الوظيفة:** الطالب يسجل دخوله ويصور الباركود لتسجيل الحضور.

**تشغيل التطبيق:**
```bash
cd expo-app
npm install
npx expo start
```

**بناء APK للأندرويد:**
```bash
cd expo-app
npx eas build --platform android
```

**شاشات التطبيق:**
- 🔐 **تسجيل الدخول** - رقم موبايل + باسورد
- 👨‍🏫 **اختر المدرس** - لو مسجل عند أكتر من مدرس يختار منهم
- 📷 **المسح** - كاميرا بتصور الباركود
- ✅ **التأكيد** - رسالة نجاح تسجيل الحضور
- 📋 **السجل** - سجل حضور الطالب

---

### 3. 🌐 Backend (NestJS)
**API Endpoints الجديدة:**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/attendance/generate` | المدرس يولد باركود جديد |
| `GET` | `/attendance/current/:tenantId` | جلب الباركود الحالي للمدرس |
| `POST` | `/attendance/scan` | الطالب يسجل حضوره |
| `GET` | `/attendance/my` | سجل حضور الطالب |
| `GET` | `/attendance/students/:tenantId` | طلاب مدرس مع إحصائيات |
| `GET` | `/attendance/teachers` | كل المدرسين مع عدد طلابهم |
| `POST` | `/whatsapp/send-report` | إرسال تقرير لولي أمر |
| `GET` | `/enrollments/my-teachers` | المدرسين المسجل عندهم الطالب |

---

### 4. 🗄️ صفحة الأدمن - الحضور والطلاب
**المسار:** `frontend/src/app/admin/attendance/page.tsx`
**الرابط:** `/admin/attendance`

**المميزات:**
- قائمة بكل المدرسين مع عدد طلابهم
- اختيار مدرس = عرض جميع طلابه مع:
  - نسبة الحضور
  - درجات الاختبارات
  - رقم ولي الأمر
- زر إرسال تقرير واتساب لكل طالب
- زر إرسال تقرير لكل الطلاب دفعة واحدة

---

### 5. 🗄️ قاعدة البيانات - Migration
بعد الـ deploy، شغل الـ migration على Railway:

```bash
# على Railway CLI أو Dashboard
npx prisma migrate deploy
```

أو من Backend:
```bash
cd backend
npx prisma db push
```

---

## 🚀 خطوات الـ Deploy

1. **Backend:** push للـ Git → Railway يبني تلقائياً
2. **Frontend:** push للـ Git → Vercel/Railway يبني تلقائياً  
3. **DB Migration:** شغل `npx prisma migrate deploy` على Railway
4. **Desktop App:** `npm run build` → ابعت الـ `.exe` للمدرسين
5. **Mobile App:** `eas build --platform android` → ارفع على Play Store أو وزّع الـ APK

---

## 📊 سير عمل النظام

```
المدرس يفتح Desktop App
        ↓
يسجل دخوله (مرة واحدة)
        ↓
يظهر باركود QR كبير (يتجدد كل 10 ث)
        ↓
الطالب يفتح تطبيق الموبايل
        ↓
يسجل دخوله (مرة واحدة)
        ↓
يختار اسم المدرس (لو متسجل عند أكتر من مدرس)
        ↓
يصور الباركود
        ↓
يظهر له رسالة ✅ "تم تسجيل الحضور"
        ↓
في نهاية الشهر: الأدمن يضغط "إرسال التقارير"
        ↓
كل ولي أمر يستلم تقرير على الواتساب عن ابنه
```
