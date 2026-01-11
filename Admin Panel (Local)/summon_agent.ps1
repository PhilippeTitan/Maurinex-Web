# Maurinex Agent Manager
# This script monitors the local backend and auto-kills the AI bridge if the server goes down.
$Host.UI.RawUI.WindowTitle = "MAURINEX AGENT MANAGER"

# Absolute Path to project root
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location -Path $ProjectRoot

# 1. Launch the Bridge script (Hidden)
$BridgeScript = Join-Path $PSScriptRoot "agent_bridge.ps1"
$BridgeProc = Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$BridgeScript`"" -WindowStyle Hidden -PassThru

Write-Host "[MANAGER] Monitoring Backend (localhost:3000)..."

# 2. Monitor loop
while($true) {
    try {
        # Check if port 3000 is still listening
        $tcp = New-Object System.Net.Sockets.TcpClient
        $connection = $tcp.BeginConnect("localhost", 3000, $null, $null)
        $wait = $connection.AsyncWaitHandle.WaitOne(1000, $false)
        
        if (-not $wait) {
            # Server is down or unreachable
            Write-Host "[MANAGER] Backend lost. Initiating cleanup..." -ForegroundColor Red
            
            # Kill the specific bridge process we started
            Stop-Process -Id $BridgeProc.Id -Force -ErrorAction SilentlyContinue
            
            # Kill any other ghost instances by window title just in case
            Get-Process | Where-Object {$_.MainWindowTitle -like '*MAURINEX VIP AGENT BRIDGE*'} | Stop-Process -Force -ErrorAction SilentlyContinue
            
            exit
        } else {
            $tcp.EndConnect($connection)
        }
        $tcp.Close()
    } catch {
        # Error in check usually means server is gone
        Write-Host "[MANAGER] Connection Error. Shutting down..." -ForegroundColor Red
        Stop-Process -Id $BridgeProc.Id -Force -ErrorAction SilentlyContinue
        exit
    }
    Start-Sleep -Seconds 5
}
