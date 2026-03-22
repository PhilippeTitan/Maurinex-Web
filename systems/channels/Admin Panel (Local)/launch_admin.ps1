# Maurinex Admin Stealth Launcher
# This script starts the Node.js server in a hidden window.
$Host.UI.RawUI.WindowTitle = "MAURINEX ADMIN SERVER"

# Absolute Path to project root
$ProjectRoot = "C:\MAURINEX\Maurinex Web\Admin Panel (Local)"
Set-Location -Path $ProjectRoot

Write-Host "[SYSTEM] Launching Admin Server in Stealth Mode..." -ForegroundColor Green

# Start the Node process hidden
# It will stay in the background. To kill it, use the Admin UI "Kill Server" button.
Start-Process node -ArgumentList "server.js" -WindowStyle Hidden

Write-Host "[SUCCESS] Server is running on http://localhost:3000"
Write-Host "You can close this window now. The server will stay alive."
Start-Sleep -Seconds 3
exit
