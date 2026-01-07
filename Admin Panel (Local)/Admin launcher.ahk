#SingleInstance Force

serverCmd := 'cmd.exe /k "title Maurinex SERVER && cd /d "C:\MAURINEX\Maurinex Web\Admin Panel (Local)" && node server.js"'

; =========================
; START SYSTEM — Ctrl+Shift+O
; =========================
^+o::{
    Run serverCmd
    Sleep 1500
    Run 'http://localhost:3000'
}

; =========================
; STOP SERVER — Ctrl+Shift+P
; =========================
^+p::{
    ; Kill all node processes (adjust if needed)
    Run 'taskkill /F /IM node.exe', , "Hide"
}
