const fs = require('fs');
const path = require('path');

async function buildGooglePlayPackage() {
    console.log('🚀 بدء تحويل المنصة إلى تطبيق أندرويد (Google Play Package)...');

    const manifestObj = {
        name: "أكاديمية الشاطر - Shater Academy",
        short_name: "شاطر أكاديمي",
        description: "المنصة التعليمية الذكية للطلاب والمدرسين في مصر والوطن العربي",
        start_url: "https://alshateracademy.com/student/dashboard",
        scope: "https://alshateracademy.com/",
        display: "standalone",
        orientation: "portrait",
        background_color: "#0B0F19",
        theme_color: "#4F46E5",
        icons: [
            {
                src: "https://alshateracademy.com/icon-512x512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "any maskable"
            },
            {
                src: "https://alshateracademy.com/icon-192x192.png",
                sizes: "192x192",
                type: "image/png",
                purpose: "any maskable"
            }
        ],
        shortcuts: [
            {
                name: "الرئيسية",
                url: "https://alshateracademy.com/student/dashboard",
                icons: [{ src: "https://alshateracademy.com/icon-192x192.png", sizes: "192x192" }]
            }
        ],
        screenshots: []
    };

    const payload = {
        packageId: "com.alshateracademy.app",
        name: "أكاديمية الشاطر - Shater Academy",
        launcherName: "شاطر أكاديمي",
        host: "alshateracademy.com",
        startUrl: "/student/dashboard",
        webManifestUrl: "https://alshateracademy.com/manifest.webmanifest",
        webManifest: manifestObj,
        iconUrl: "https://alshateracademy.com/icon-512x512.png",
        maskableIconUrl: "https://alshateracademy.com/icon-512x512.png",
        themeColor: "#4F46E5",
        navigationColor: "#0B0F19",
        backgroundColor: "#0B0F19",
        display: "standalone",
        orientation: "portrait",
        appVersion: "1.0.0",
        appVersionCode: 1,
        fallbackType: "customtabs",
        enableNotifications: true,
        shortcuts: manifestObj.shortcuts,
        signingMode: "new",
        signing: {
            file: null,
            alias: "android",
            storePassword: "shateracademy",
            keyPassword: "shateracademy",
            fullName: "Shater Academy",
            organization: "Shater Academy",
            organizationalUnit: "Tech",
            countryCode: "EG"
        }
    };

    console.log('📦 جاري إرسال الطلب لإنشاء حزمة الـ Android App Bundle (.aab) والـ APK...');
    
    try {
        const res = await fetch('https://pwabuilder-cloudapk.azurewebsites.net/generateAppPackage', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            console.log(`⚠️ الاستجابة: ${res.status} ${res.statusText}`);
            const text = await res.text();
            console.log(text);
            return;
        }

        const buffer = await res.arrayBuffer();
        const outputPath = path.join(__dirname, 'ShaterAcademy-Android-GooglePlay.zip');
        fs.writeFileSync(outputPath, Buffer.from(buffer));
        console.log(`\n=======================================================`);
        console.log(`✅ تم إنشاء حزمة التطبيق بنجاح وحفظها في:`);
        console.log(`📁 ${outputPath}`);
        console.log(`=======================================================`);
    } catch (err) {
        console.error('❌ حدث خطأ أثناء التحويل:', err);
    }
}

buildGooglePlayPackage();
