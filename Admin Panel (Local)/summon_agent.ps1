# Set Window Title
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT (SUMMONER)"

# Absolute Path to project root
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location -Path $ProjectRoot

# Launch the Bridge script in a new persistent window (Hidden)
# This removes it from the taskbar entirely.
$BridgeScript = Join-Path $PSScriptRoot "agent_bridge.ps1"
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$BridgeScript`"" -WindowStyle Hidden

# Exit immediately so the summoner window disappears
exit