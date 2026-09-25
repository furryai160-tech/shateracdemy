# =======================================================
# connect-and-setup.ps1 - Direct Sync & Deploy to VPS
# =======================================================

$SERVER_IP = "72.60.47.174"
$SERVER_PASS = "2081049Yy#12"
$ROOT_DIR = "d:\shateracdemy1-main"

Write-Host "=====================================================" -ForegroundColor Cyan
Write-Host "  Deploying Shater Academy & WhatsApp Baileys to VPS" -ForegroundColor Green
Write-Host "=====================================================" -ForegroundColor Cyan

# 1. Package backend and hostinger into tar.gz
$tempTar = "$env:TEMP\backend-deploy.tar.gz"
if (Test-Path $tempTar) { 
    Remove-Item -Path $tempTar -Force -ErrorAction SilentlyContinue 
}

Write-Host "Creating archive (excluding node_modules, dist)..." -ForegroundColor Yellow

$tarArgs = @(
    "--exclude=node_modules",
    "--exclude=dist",
    "--exclude=.git",
    "-czf",
    $tempTar,
    "-C",
    $ROOT_DIR,
    "backend",
    "hostinger"
)

$tarProcess = Start-Process -FilePath "tar.exe" -ArgumentList $tarArgs -NoNewWindow -Wait -PassThru

if (-not (Test-Path $tempTar) -or (Get-Item $tempTar).Length -lt 1000) {
    Write-Host "Failed to create archive at $tempTar" -ForegroundColor Red
    exit 1
}

$tarSize = [math]::Round(((Get-Item $tempTar).Length / 1MB), 2)
Write-Host "Archive created successfully ($tarSize MB)" -ForegroundColor Green

# 2. Ensure Posh-SSH module
if (-not (Get-Module -ListAvailable -Name Posh-SSH)) {
    Write-Host "Installing Posh-SSH module..." -ForegroundColor Yellow
    Install-Module -Name Posh-SSH -Force -Scope CurrentUser
}
Import-Module Posh-SSH

$Password = ConvertTo-SecureString $SERVER_PASS -AsPlainText -Force
$Credential = New-Object System.Management.Automation.PSCredential("root", $Password)

try {
    Write-Host "Connecting to VPS ($SERVER_IP)..." -ForegroundColor Cyan
    $SshSession = New-SSHSession -ComputerName $SERVER_IP -Credential $Credential -AcceptKey -Force

    if (-not $SshSession) {
        Write-Host "SSH connection failed!" -ForegroundColor Red
        exit 1
    }
    Write-Host "Connected to VPS successfully!" -ForegroundColor Green

    # 3. Upload archive via SCP
    Write-Host "Uploading archive to VPS (/tmp/backend-deploy.tar.gz)..." -ForegroundColor Cyan
    Invoke-SSHCommand -SessionId $SshSession.SessionId -Command "mkdir -p /tmp" | Out-Null
    Set-SCPItem -ComputerName $SERVER_IP -Credential $Credential -Path $tempTar -Destination "/tmp" -AcceptKey -Force -NewName "backend-deploy.tar.gz"
    Write-Host "Upload completed!" -ForegroundColor Green

    # 4. Extract and rebuild Docker container on VPS
    Write-Host "Extracting files and rebuilding Docker on VPS..." -ForegroundColor Yellow

    $cmd1 = "mkdir -p /app/shater-academy && tar -xzf /tmp/backend-deploy.tar.gz -C /app/shater-academy/ && rm -f /tmp/backend-deploy.tar.gz"
    $r1 = Invoke-SSHCommand -SessionId $SshSession.SessionId -Command $cmd1
    if ($r1.Error) { Write-Host $r1.Error -ForegroundColor Yellow }

    $cmd2 = "rm -rf /app/.wwebjs_auth/* 2>/dev/null || true"
    Invoke-SSHCommand -SessionId $SshSession.SessionId -Command $cmd2 | Out-Null

    $cmd3 = "cd /app/shater-academy/hostinger && (docker-compose -f docker-compose.yml build --no-cache backend || docker compose -f docker-compose.yml build --no-cache backend)"
    Write-Host "Running Docker build (this takes ~1-2 minutes)..." -ForegroundColor Cyan
    $r3 = Invoke-SSHCommand -SessionId $SshSession.SessionId -Command $cmd3 -TimeOut 600
    if ($r3.Output) { Write-Host ($r3.Output -join "`n") -ForegroundColor White }
    if ($r3.Error) { Write-Host ($r3.Error -join "`n") -ForegroundColor Yellow }

    $cmd4 = "cd /app/shater-academy/hostinger && (docker-compose -f docker-compose.yml up -d --force-recreate backend || docker compose -f docker-compose.yml up -d --force-recreate backend)"
    Write-Host "Starting updated container..." -ForegroundColor Cyan
    $r4 = Invoke-SSHCommand -SessionId $SshSession.SessionId -Command $cmd4 -TimeOut 120
    if ($r4.Output) { Write-Host ($r4.Output -join "`n") -ForegroundColor White }

    Write-Host "Waiting 15 seconds for backend initialization..." -ForegroundColor Cyan
    Start-Sleep -Seconds 15

    # 5. Check WhatsApp Status
    Write-Host "Checking WhatsApp endpoint on VPS..." -ForegroundColor Cyan
    $r5 = Invoke-SSHCommand -SessionId $SshSession.SessionId -Command "curl -s http://localhost:4000/whatsapp/status"
    Write-Host "WhatsApp Status: $($r5.Output)" -ForegroundColor Green

    Write-Host "=====================================================" -ForegroundColor Green
    Write-Host "Deployment completed successfully!" -ForegroundColor Green
    Write-Host "Open now in your browser: https://api.alshateracademy.com/whatsapp/qr" -ForegroundColor Cyan
    Write-Host "=====================================================" -ForegroundColor Green

    Remove-SSHSession -SessionId $SshSession.SessionId -ErrorAction SilentlyContinue

} catch {
    Write-Host "Error occurred: $_" -ForegroundColor Red
}
