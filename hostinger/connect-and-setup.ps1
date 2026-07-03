# ═══════════════════════════════════════════════════════════
# connect-and-setup.ps1 — إعداد سيرفر Hostinger VPS
# شغّل الملف ده من PowerShell كـ Administrator:
# powershell -ExecutionPolicy Bypass -File connect-and-setup.ps1
# ═══════════════════════════════════════════════════════════

$SERVER_IP = "72.60.47.174"
$SERVER_PASS = "2081049Yy#12"
$GITHUB_REPO = "https://github.com/furryai160-tech/shateracdemy1.git"

Write-Host "🚀 بدء إعداد سيرفر Hostinger..." -ForegroundColor Green

# تثبيت Posh-SSH لو مش موجود
if (-not (Get-Module -ListAvailable -Name Posh-SSH)) {
    Write-Host "📦 تثبيت Posh-SSH module..." -ForegroundColor Yellow
    Install-Module -Name Posh-SSH -Force -Scope CurrentUser
}

Import-Module Posh-SSH

# إنشاء الـ credentials
$Password = ConvertTo-SecureString $SERVER_PASS -AsPlainText -Force
$Credential = New-Object System.Management.Automation.PSCredential("root", $Password)

Write-Host "🔗 الاتصال بالسيرفر $SERVER_IP ..." -ForegroundColor Yellow

try {
    # الاتصال بالسيرفر
    $Session = New-SSHSession -ComputerName $SERVER_IP -Credential $Credential -AcceptKey -Force

    Write-Host "✅ متصل بالسيرفر!" -ForegroundColor Green

    function Run-SSH {
        param($cmd, $desc)
        Write-Host "`n⏳ $desc ..." -ForegroundColor Cyan
        $result = Invoke-SSHCommand -SessionId $Session.SessionId -Command $cmd -TimeOut 300
        if ($result.ExitStatus -eq 0) {
            Write-Host "✅ تم!" -ForegroundColor Green
        } else {
            Write-Host "⚠️ ربما في خطأ - تابع:" -ForegroundColor Yellow
        }
        Write-Host $result.Output
    }

    # 1. تحديث النظام
    Run-SSH "apt-get update -y" "تحديث النظام"

    # 2. تثبيت الأدوات
    Run-SSH "apt-get install -y curl git nginx certbot python3-certbot-nginx ufw htop nano 2>&1" "تثبيت الأدوات الأساسية"

    # 3. تثبيت Docker
    Run-SSH "curl -fsSL https://get.docker.com | bash 2>&1" "تثبيت Docker"
    Run-SSH "systemctl enable docker && systemctl start docker" "تشغيل Docker"

    # 4. تثبيت Docker Compose
    Run-SSH 'curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose && chmod +x /usr/local/bin/docker-compose' "تثبيت Docker Compose"

    # 5. إعداد Firewall
    Run-SSH "ufw allow OpenSSH && ufw allow 'Nginx Full' && ufw --force enable" "إعداد Firewall"

    # 6. كلون المشروع
    Run-SSH "mkdir -p /app/shater-academy" "إنشاء مجلد المشروع"
    Run-SSH "cd /app/shater-academy && git clone $GITHUB_REPO . 2>&1" "تحميل المشروع من GitHub"

    # 7. التحقق
    Run-SSH "docker --version && docker-compose --version && ls /app/shater-academy/" "التحقق من الإعداد"

    Write-Host "`n✅ الإعداد اكتمل بنجاح!" -ForegroundColor Green
    Write-Host "السيرفر جاهز على: $SERVER_IP" -ForegroundColor Green

    # إغلاق الجلسة
    Remove-SSHSession -SessionId $Session.SessionId

} catch {
    Write-Host "❌ خطأ في الاتصال: $_" -ForegroundColor Red
    Write-Host "تأكد من إن السيرفر شغّال والباسورد صح" -ForegroundColor Yellow
}
