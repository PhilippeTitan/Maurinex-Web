#SingleInstance Force

; Path to the new Stealth Launcher
launcherPath := "powershell.exe -ExecutionPolicy Bypass -File `"C:\MAURINEX\Maurinex Web\Admin Panel (Local)\launch_admin.ps1`""

; =========================
; START SYSTEM — Ctrl+Shift+O
; =========================
^+o::{
    Run launcherPath, , "Hide"
    Sleep 2000
    Run 'http://localhost:3000'
}

; =========================
; STOP SERVER (Nuclear) — Ctrl+Shift+P
; =========================
; NOTE: It's better to use the "Kill Server" button in the Admin UI, 
; but this remains as a manual emergency override.
^+p::{
    Run 'taskkill /F /IM node.exe', , "Hide"
    ; Also kill any lingering powershell managers/bridges
    Run 'powershell -Command "Get-CimInstance Win32_Process -Filter \"Name = \'\'powershell.exe\'\'\" \" | Where-Object { $_.CommandLine -like \'\' *agent_bridge.ps1*\'\' -or $_.CommandLine -like \'\' *summon_agent.ps1*\'\' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }"', , "Hide"
}