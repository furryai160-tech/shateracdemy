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
    Write-Host "Creating project directories..." -ForegroundColor Cyan
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "mkdir -p /app/shater-academy/hostinger"

    # 2. Upload files
    Write-Host "Uploading configuration files..." -ForegroundColor Cyan
    $envContent = [System.IO.File]::ReadAllText("d:\shateracdemy1-main\hostinger\.env")
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "cat << 'EOF' > /app/shater-academy/hostinger/.env`n$envContent`nEOF"

    $deployContent = [System.IO.File]::ReadAllText("d:\shateracdemy1-main\hostinger\first-deploy.sh")
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "cat << 'EOF' > /app/shater-academy/hostinger/first-deploy.sh`n$deployContent`nEOF"

    $nginxContent = [System.IO.File]::ReadAllText("d:\shateracdemy1-main\hostinger\nginx.conf")
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "cat << 'EOF' > /app/shater-academy/hostinger/nginx.conf`n$nginxContent`nEOF"

    $dockerContent = [System.IO.File]::ReadAllText("d:\shateracdemy1-main\hostinger\docker-compose.yml")
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "cat << 'EOF' > /app/shater-academy/hostinger/docker-compose.yml`n$dockerContent`nEOF"

    # 3. Execute deploy.sh to pull and rebuild
    Write-Host "Updating and rebuilding backend on VPS..." -ForegroundColor Green
    $res = Invoke-SSHCommand -SessionId $Session.SessionId -Command "bash /app/shater-academy/hostinger/deploy.sh" -TimeOut 600
    if ($res.Output) {
        Write-Host ($res.Output -join "`n")
    }

    # 4. Test live API
    Write-Host "Testing live API endpoint..." -ForegroundColor Cyan
    $testPublic = Invoke-SSHCommand -SessionId $Session.SessionId -Command "curl -s -o /dev/null -w '%{http_code}' https://api.alshateracademy.com/plans/public"
    Write-Host "Public Domain Test (https://api.alshateracademy.com/plans/public): $($testPublic.Output)" -ForegroundColor Green

    Write-Host "Hostinger VPS Update Finished Successfully!" -ForegroundColor Green

    Remove-SSHSession -SessionId $Session.SessionId

} catch {
    Write-Host "Error occurred: $_" -ForegroundColor Red
}
