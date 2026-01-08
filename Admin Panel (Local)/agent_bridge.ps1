# Maurinex VIP Agent Bridge (v5.3 - UTF-8 Shielded)
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT BRIDGE"
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location $ProjectRoot

# FORCE UTF-8 FOR EVERYTHING (The "Anti-Mangle" Shield)
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Utf8NoBom = New-Object System.Text.UTF8Encoding $False

Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "   MAURINEX VIP AGENT BRIDGE ACTIVE    " -ForegroundColor Magenta
Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "[MODE] UTF-8 Shielded / Intent Restricted" -ForegroundColor Green
Write-Host "Monitoring Shadow Bridge..." -ForegroundColor Gray

$Inbox = Join-Path $PSScriptRoot "shadow_inbox.json"
$Outbox = Join-Path $PSScriptRoot "shadow_outbox.json"

function Write-Outbox($replyText) {
    $Output = @{
        status = "replied"
        reply = $replyText
        timestamp = (Get-Date).ToString("o")
    } | ConvertTo-Json
    $TempFile = $Outbox + ".tmp"
    [System.IO.File]::WriteAllText($TempFile, $Output, $Utf8NoBom)
    Move-Item -Path $TempFile -Destination $Outbox -Force
}

# Initial Handshake
Write-Outbox "VIP UPLINK: READY. Encoding Shield active."

while($true) {
    if (Test-Path $Inbox) {
        try {
            $rawContent = Get-Content $Inbox -Raw -Encoding UTF8
            $Data = $rawContent | ConvertFrom-Json
            
            if ($Data.status -eq "awaiting_agent") {
                $UserCmd = $Data.command
                Write-Host ("TASK: " + $UserCmd) -ForegroundColor Cyan
                
                $Data.status = "processing"
                [System.IO.File]::WriteAllText($Inbox, ($Data | ConvertTo-Json), $Utf8NoBom)

                Write-Host "VIP Agent is thinking..." -ForegroundColor Yellow
                
                # STRICTER INSTRUCTIONS: Surgical Editing Only
                $Instruction = "CONTEXT: Maurinex VIP Agent. TASK: $UserCmd. 
                
                STRICT RULES:
                1. You are a SURGICAL EDITOR. 
                2. ONLY modify the specific keys/items mentioned in the task. 
                3. DO NOT 'improve' or 'polish' any other part of the file. 
                4. Keep prices, technical identifiers, and existing translations for other keys EXACTLY as they are.
                5. If modifying a file, output the FULL file content in a code block starting with 'VIP_MODIFICATION_REQ: [path]'. 
                6. Double-check that you haven't accidentally changed language strings (e.g. Spanish to English) in unrelated sections."
                
                # Execute CLI with UTF-8 Capture
                $AiOutputArray = & gemini --resume latest "$Instruction"
                $FullText = $AiOutputArray -join "`n"

                # --- CODE EXTRACTION LOGIC ---
                $WasApplied = $false
                $Pattern = 'VIP_MODIFICATION_REQ:\s*([^\n\r]+)\s*\r?\n+```[a-z]*\s*([\s\S]+?)```'
                if ($FullText -match $Pattern) {
                    $FilePath = $Matches[1].Trim()
                    $NewCode = $Matches[2].Trim()
                    Write-Host ("SYSTEM: Applying requested change to: " + $FilePath) -ForegroundColor Cyan
                    try {
                        [System.IO.File]::WriteAllText($FilePath, $NewCode, $Utf8NoBom)
                        $WasApplied = $true
                        Write-Host "SYSTEM: File updated successfully." -ForegroundColor Green
                    } catch {
                        Write-Host ("ERROR: Failed to write: " + $_.Exception.Message) -ForegroundColor Red
                    }
                }

                $CleanedLines = $AiOutputArray | Where-Object { $_ -notmatch "Loaded cached credentials|Resuming session|I will now|I will begin" }
                $ReplyText = $CleanedLines -join "`n"
                if ($WasApplied) { $ReplyText = $ReplyText + "`n`n(System: File modifications applied successfully.)" }
                
                Write-Outbox $ReplyText.Trim()
                Write-Host "DONE: Response beamed to UI." -ForegroundColor Green
                if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
            }
        } catch {
            Write-Host ("ERROR: bridge loop: " + $_.Exception.Message) -ForegroundColor Red
        }
    }
    Start-Sleep -Seconds 1
}
