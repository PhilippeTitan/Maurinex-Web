#SingleInstance Force

serverCmd := 'cmd.exe /k cd /d "C:\MAURINEX\Maurinex Web\Admin Panel (Local)" && node server.js'

; =========================
; START SERVER — Ctrl+Shift+O
; =========================
^+o::{
    Run serverCmd
    Sleep 1200
    Run 'http://localhost:3000'
}

; =========================
; STOP SERVER — Ctrl+Shift+P
; =========================
^+p::{
    ; Kill all node processes (adjust if needed)
    Run 'taskkill /F /IM node.exe', , "Hide"
}
