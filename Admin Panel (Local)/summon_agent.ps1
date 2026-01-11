# Set Window Title
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT (SUMMONER)"

# Absolute Path to project root
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location -Path $ProjectRoot

# Launch the Bridge script in a new persistent window (Minimized)
# Minimized is better than Hidden for stability—it stays in the taskbar but out of view.
$BridgeScript = Join-Path $PSScriptRoot "agent_bridge.ps1"
Start-Process powershell -ArgumentList "-NoExit", "-ExecutionPolicy", "Bypass", "-File", "`"$BridgeScript`"" -WindowStyle Minimized

# Exit immediately so the summoner window disappears
exit