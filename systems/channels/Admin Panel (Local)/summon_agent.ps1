# Maurinex Agent Manager
# This script monitors the local backend and auto-kills the AI bridge if the server goes down.
$Host.UI.RawUI.WindowTitle = "MAURINEX AGENT MANAGER"

# Absolute Path to project root
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location -Path $ProjectRoot

$LogFile = Join-Path $PSScriptRoot "manager_activity.log"

function Log($msg) {
    $time = (Get-Date).ToString("HH:mm:ss")
    "[$time] $msg" | Out-File -FilePath $LogFile -Append -Encoding UTF8
}

Log "Starting Manager..."

# 1. Launch the Bridge script (Hidden)
$BridgeScript = Join-Path $PSScriptRoot "agent_bridge.ps1"
$BridgeProc = Start-Process powershell -ArgumentList "-ExecutionPolicy", "Bypass", "-File", "`"$BridgeScript`"" -WindowStyle Hidden -PassThru

Log "Monitoring Backend (localhost:3000)..."

# 2. Monitor loop
while($true) {
    try {
        # Check if port 3000 is still listening
        $tcp = New-Object System.Net.Sockets.TcpClient
        $connection = $tcp.BeginConnect("localhost", 3000, $null, $null)
        $wait = $connection.AsyncWaitHandle.WaitOne(1000, $false)
        
        if (-not $wait) {
            # Server is down or unreachable
            Log "Backend lost. Initiating cleanup..."
            
            # A. Kill the specific tracked process
            Stop-Process -Id $BridgeProc.Id -Force -ErrorAction SilentlyContinue
            
            # B. Wait for OS to register the kill
            Start-Sleep -Seconds 2
            
            # C. Deep Cleanup: Find any powershell process running our specific bridge script
            Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe'" | Where-Object { 
                $_.CommandLine -like "*agent_bridge.ps1*" 
            } | ForEach-Object { 
                Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue 
            }
            
            exit
        } else {
            $tcp.EndConnect($connection)
        }
        $tcp.Close()
    } catch {
        Log "Connection Interrupted. Shutting down..."
        Stop-Process -Id $BridgeProc.Id -Force -ErrorAction SilentlyContinue
        exit
    }
    Start-Sleep -Seconds 5
}