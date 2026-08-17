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

    # 3. Execute first-deploy.sh
    Write-Host "Running first-deploy.sh on remote server..." -ForegroundColor Green
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "chmod +x /app/shater-academy/hostinger/first-deploy.sh && bash /app/shater-academy/hostinger/first-deploy.sh" -TimeOut 900
    
    # 4. Overwrite with latest Dockerfile and rebuild cleanly
    Write-Host "Rebuilding Docker with latest Dockerfile..." -ForegroundColor Cyan
    $dockerfileContent = [System.IO.File]::ReadAllText("d:\shateracdemy1-main\backend\Dockerfile")
    Invoke-SSHCommand -SessionId $Session.SessionId -Command "cat << 'EOF' > /app/shater-academy/backend/Dockerfile`n$dockerfileContent`nEOF"
    
    $rebuild = Invoke-SSHCommand -SessionId $Session.SessionId -Command "cd /app/shater-academy/hostinger && docker-compose build --no-cache && docker-compose up -d" -TimeOut 600
    if ($rebuild.Output) {
        Write-Host ($rebuild.Output -join "`n")
    }

    # 5. Test endpoints
    Write-Host "Testing endpoints on VPS..." -ForegroundColor Cyan
    Start-Sleep -Seconds 15
    $testLocal = Invoke-SSHCommand -SessionId $Session.SessionId -Command "curl -s -o /dev/null -w '%{http_code}' http://localhost:4000/plans/public"
    Write-Host "Local VPS Test (http://localhost:4000/plans/public): $($testLocal.Output)" -ForegroundColor Yellow

    $testPublic = Invoke-SSHCommand -SessionId $Session.SessionId -Command "curl -s -o /dev/null -w '%{http_code}' https://api.alshateracademy.com/plans/public"
    Write-Host "Public Domain Test (https://api.alshateracademy.com/plans/public): $($testPublic.Output)" -ForegroundColor Green

    Write-Host "Hostinger VPS Deployment and Testing Finished!" -ForegroundColor Green

    Remove-SSHSession -SessionId $Session.SessionId

} catch {
    Write-Host "Error occurred: $_" -ForegroundColor Red
}
