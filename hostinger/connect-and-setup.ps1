# =======================================================
# connect-and-setup.ps1 - Deploy Backend to Hostinger VPS
# =======================================================

$SERVER_IP = "72.60.47.174"
$SERVER_PASS = "2081049Yy#12"

Write-Host "Connecting to Hostinger VPS ($SERVER_IP)..." -ForegroundColor Green

if (-not (Get-Module -ListAvailable -Name Posh-SSH)) {
    Write-Host "Installing Posh-SSH module..." -ForegroundColor Yellow
    Install-Module -Name Posh-SSH -Force -Scope CurrentUser
}

Import-Module Posh-SSH

$Password = ConvertTo-SecureString $SERVER_PASS -AsPlainText -Force
$Credential = New-Object System.Management.Automation.PSCredential("root", $Password)

try {
    $Session = New-SSHSession -ComputerName $SERVER_IP -Credential $Credential -AcceptKey -Force

    if (-not $Session) {
        Write-Host "Failed to create SSH session" -ForegroundColor Red
        exit 1
    }

    Write-Host "Connected to VPS successfully!" -ForegroundColor Green

    # 1. Create Directories
    Write-Host "Ensuring project directories..." -ForegroundColor Cyan
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "mkdir -p /app/shater-academy/hostinger"

    # 2. Upload latest deploy script directly
    Write-Host "Uploading latest deploy.sh..." -ForegroundColor Cyan
    $deployContent = [System.IO.File]::ReadAllText("d:\shateracdemy1-main\hostinger\deploy.sh")
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "cat << 'EOF' > /app/shater-academy/hostinger/deploy.sh`n$deployContent`nEOF"
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "chmod +x /app/shater-academy/hostinger/deploy.sh"

    # 3. Execute deploy.sh to pull, rebuild, and launch
    Write-Host "Updating and rebuilding backend with Baileys on VPS..." -ForegroundColor Green
    $res = Invoke-SSHCommand -SessionId $Session.SessionId -Command "bash /app/shater-academy/hostinger/deploy.sh" -TimeOut 900

    if ($res.Output) {
        Write-Host ($res.Output -join "`n") -ForegroundColor White
    }
    if ($res.Error) {
        Write-Host ($res.Error -join "`n") -ForegroundColor Yellow
    }

    # 4. Check WhatsApp status live from server
    Write-Host "Checking WhatsApp endpoint on VPS..." -ForegroundColor Cyan
    $waStatus = Invoke-SSHCommand -SessionId $Session.SessionId -Command "curl -s http://localhost:4000/whatsapp/status"
    Write-Host "WhatsApp Status: $($waStatus.Output)" -ForegroundColor Green

    Write-Host "`n🚀 Hostinger VPS Update Finished Successfully!" -ForegroundColor Green
    Write-Host "👉 Open now in browser: https://api.alshateracademy.com/whatsapp/qr" -ForegroundColor Cyan

    Remove-SSHSession -SessionId $Session.SessionId

} catch {
    Write-Host "Error occurred: $_" -ForegroundColor Red
}
