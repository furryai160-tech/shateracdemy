# دليل رفع تطبيق أكاديمية الشاطر (Shater Academy) على متجر Google Play

لتشغيل تطبيق **PWA** على متجر Google Play كـ **Trusted Web Activity (TWA)** رسمي، يتم تحويله إلى ملف **Android App Bundle (.aab)** يرفع مباشرة على Google Play Console.

---

## ⚡ الطريقة الأولى (الأسهل والأسرع - بنقرة واحدة أونلاين):

1. **افتح موقع أداة PWABuilder الرسمية (من مايكروسوفت وجوجل)**:
   👉 **[https://www.pwabuilder.com](https://www.pwabuilder.com)**

2. **أدخل رابط المنصة الخاص بك**:
   ```
   https://alshateracademy.com
   ```
   واضغط على **Start**.

3. سيقوم الموقع بفحص الـ Manifest والـ PWA والتأكد من استيفاء جميع شروط Google Play بنسبة 100%.

4. اضغط على الزر الأخضر **Package for Stores** ثم اختر **Android**.

5. سيطلب منك تعبئة بعض البيانات البسيطة (أو ترك الإعدادات الافتراضية الجاهزة):
   - **Package ID**: `com.alshateracademy.app`
   - **App Name**: `أكاديمية الشاطر`
   - **Short Name**: `شاطر أكاديمي`

6. اضغط **Generate Package** ثم **Download Package**.

7. ستحصل على ملف ZIP يحتوي على:
   - ملف **`app-release.aab`** (هذا هو الملف الذي ترفعه في Google Play Console).
   - ملف **`assetlinks.json`** (موجود بالفعل في مجلد `frontend/public/.well-known/assetlinks.json` لديك).

---

## 🛠️ الطريقة الثانية (محلياً عبر السطر البرمجي CLI):

قم بتشغيل ملف السكربت الموجود في المجلد:
```bash
d:\shateracdemy1-main\google-play\build-bundle.bat
```
أو عبر الأمر:
```bash
cd d:\shateracdemy1-main\google-play
npx @bubblewrap/cli init --manifest=https://alshateracademy.com/manifest.webmanifest
npx @bubblewrap/cli build
```
سيقوم بتوليد ملف `app-release-signed.aab`.

---

## 📱 خطوات الرفع على Google Play Console:

1. ادخل إلى حسابك في **[Google Play Console](https://play.google.com/console)**.
2. اضغط **Create App** (إنشاء تطبيق):
   - **App name**: `أكاديمية الشاطر | Shater Academy`
   - **Default language**: `Arabic (العربية)`
   - **App or game**: `App`
   - **Free or Paid**: `Free`
3. في القائمة الجانبية، اذهب إلى **Production** -> **Create new release**.
4. قم برفع ملف **`app-release.aab`**.
5. أكمل بيانات المتجر (Main store listing):
   - **Short description**: `المنصة التعليمية الذكية للطلاب والمدرسين في مصر والوطن العربي.`
   - **Full description**: `تطبيق أكاديمية الشاطر يتيح للطلاب الاشتراك مع مختلف المدرسين، متابعة الحصص المسجلة والمباشرة، حل الامتحانات التفاعلية، ومتابعة الواجبات والمذكرات في تجربة تعليمية متطورة وسريعة.`
   - **App icon**: الأيقونة `icon-512x512.png`.
   - **Feature graphic**: صورة البانر (1024x500).
   - **Screenshots**: لقطات شاشة للتطبيق على الهاتف.
6. أكمل استبيان تصنيف المحتوى (Content Rating) وسياسة الخصوصية (`https://alshateracademy.com/privacy`).
7. اضغط **Review and release** لإرسال التطبيق للمراجعة والنشر! 🚀
