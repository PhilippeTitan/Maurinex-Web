# Maurinex VIP Agent Bridge (v3.3 - Optimized AI Instruction)
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT BRIDGE"
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location $ProjectRoot

# Setup UTF8 without BOM encoder
$Utf8NoBom = New-Object System.Text.UTF8Encoding $False

Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "   MAURINEX VIP AGENT BRIDGE ACTIVE    " -ForegroundColor Magenta
Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "Monitoring Shadow Bridge..." -ForegroundColor Gray

$Inbox = Join-Path $PSScriptRoot "shadow_inbox.json"
$Outbox = Join-Path $PSScriptRoot "shadow_outbox.json"

# Initial Handshake
$Handshake = @{
    status = "replied"
    reply = "VIP UPLINK: READY. Standing by for commands."
    timestamp = (Get-Date).ToString("o")
} | ConvertTo-Json
[System.IO.File]::WriteAllText($Outbox, $Handshake, $Utf8NoBom)

while($true) {
    if (Test-Path $Inbox) {
        try {
            $rawContent = Get-Content $Inbox -Raw
            $Data = $rawContent | ConvertFrom-Json
            
            if ($Data.status -eq "awaiting_agent") {
                $UserCmd = $Data.command
                Write-Host ("TASK: " + $UserCmd) -ForegroundColor Cyan
                
                # Update status
                $Data.status = "processing"
                $UpdateJson = $Data | ConvertTo-Json
                [System.IO.File]::WriteAllText($Inbox, $UpdateJson, $Utf8NoBom)

                Write-Host "VIP Agent is thinking..." -ForegroundColor Yellow
                
                # STRICTER INSTRUCTION: Focus on the answer, ignore shell tools
                $Instruction = "You are the Maurinex VIP Agent. Answer this message: '$UserCmd'. Do not use the 'run_shell_command' or 'replace' tools. If you need to check files, use 'read_file'. Keep your response professional and direct. Do not yap about your tools."
                
                # Execute CLI
                $AiOutputArray = & gemini "$Instruction"
                
                # Filter out the 'Loaded cached credentials' noise if it appears in the output
                $CleanedLines = $AiOutputArray | Where-Object { $_ -notmatch "Loaded cached credentials|I will begin by|I will now" }
                $FullText = $CleanedLines -join "`n"

                # Bridge handles the Outbox write
                $Output = @{
                    status = "replied"
                    reply = $FullText.Trim()
                    timestamp = (Get-Date).ToString("o")
                } | ConvertTo-Json
                
                $TempFile = $Outbox + ".tmp"
                [System.IO.File]::WriteAllText($TempFile, $Output, $Utf8NoBom)
                Move-Item -Path $TempFile -Destination $Outbox -Force

                # Cleanup
                if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
                Write-Host "DONE: Response beamed to UI." -ForegroundColor Green
            }
        } catch {
            $err = $_.Exception.Message
            Write-Host ("ERROR: bridge loop: " + $err) -ForegroundColor Red
        }
    }
    Start-Sleep -Seconds 1
}