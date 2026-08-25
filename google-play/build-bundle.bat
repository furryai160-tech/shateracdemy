@echo off
chcp 65001 >nul
echo =======================================================
echo    🚀 Shater Academy — Google Play Bundle Generator
echo =======================================================
echo.

echo [1/3] فحص وتثبيت أداة Bubblewrap الرسمية من Google...
call npx -y @bubblewrap/cli build

echo.
echo =======================================================
echo [2/3] أو يمكنك استخدام الطريقة السحابية الفورية (PWABuilder):
echo افتح الرابط: https://www.pwabuilder.com
echo واكتب رابط المنصة: https://alshateracademy.com
echo واضغط على: Build My PWA -> Android -> Download Package
echo لتحصل مباشرة على ملف الـ .aab الجاهز للرفع على Google Play Console!
echo =======================================================
echo.
pause
