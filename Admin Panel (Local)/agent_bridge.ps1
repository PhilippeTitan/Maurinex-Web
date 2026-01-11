# Maurinex VIP Agent Bridge (v5.5 - Surgical Logic Engine)
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT BRIDGE"
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location $ProjectRoot

# FORCE UTF-8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Utf8NoBom = New-Object System.Text.UTF8Encoding $False

# Model Management
$AvailableModels = @("gemini-2.0-flash-exp", "gemini-1.5-flash", "gemini-1.5-pro-latest")
$CurrentModelIndex = 0
$ForceNewSession = $false

Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "   MAURINEX VIP AGENT BRIDGE ACTIVE    " -ForegroundColor Magenta
Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "[MODE] Persona: Senior CLI Engineer" -ForegroundColor Green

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

Write-Outbox "VIP UPLINK: READY. Waiting for input..."

while($true) {
    if (Test-Path $Inbox) {
        try {
            $rawContent = Get-Content $Inbox -Raw -Encoding UTF8
            $Data = $rawContent | ConvertFrom-Json
            
            if ($Data.status -eq "awaiting_agent") {
                $UserCmd = $Data.command
                Write-Host ("TASK: " + $UserCmd) -ForegroundColor Cyan
                
                # --- SYSTEM PING HANDLER (Instant Reply) ---
                if ($UserCmd -eq "__SYSTEM_PING__") {
                    Write-Host "PING RECEIVED. Replying PONG." -ForegroundColor Green
                    Write-Outbox "__SYSTEM_PONG__"
                    
                    # Reset inbox
                    $Data.status = "processed"
                    [System.IO.File]::WriteAllText($Inbox, ($Data | ConvertTo-Json), $Utf8NoBom)
                    if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
                    continue
                }

                $Data.status = "processing"
                [System.IO.File]::WriteAllText($Inbox, ($Data | ConvertTo-Json), $Utf8NoBom)

                Write-Host "VIP Agent is thinking..." -ForegroundColor Yellow
                
                # PERSONA: SENIOR CLI ENGINEER
                $Instruction = @"
                You are the Maurinex VIP Agent.
                PERSONA: Senior Software Engineer (CLI Style).
                USER INPUT: '$UserCmd'

                --- PROTOCOL ---
                1. CLASSIFY: Is this a REQUEST FOR INFO (Chat) or a REQUEST TO MODIFY CODE (Action)?

                --- PATH A: CHAT ---
                - Style: Professional, concise, Markdown-formatted.
                - Structure: Direct answer -> Brief context (if needed).
                - Example: 'The server is running on port 3000. usage: `npm start`.'

                --- PATH B: ACTION (Modifying translations/all.js) ---
                - Context: You are editing 'translations/all.js'.
                - MANDATORY OUTPUT FORMAT:
                  1. Brief Plan: 'Applying update to [Section Name]...'
                  2. The Code Block:
                     VIP_MODIFICATION_REQ: translations/all.js
                     ```javascript
                     // ... FULL VALID FILE CONTENT (NO PLACEHOLDERS) ...
                     ```
                  3. Change Summary:
                     '**Changes Applied:**'
                     '- [DIFF] key: "Old Value" -> "New Value"'
                     '- [ADD] key: "New Entry Details"'
                     '- [DEL] key: "Deleted Entry Details"'

                - RULES:
                   * PRESERVE INTEGITY: If you output code, it MUST be the full file.
                   * LANGUAGE LOCK: 'en'=English, 'fr'=French, 'es'=Spanish.
                   * PRECISION: The Change Summary must reflect EXACTLY what changed in the code block.

                Execute now.
                "@
                
                $Attempts = 0
                $Success = $false
                while ($Attempts -lt $AvailableModels.Count -and $Success -eq $false) {
                    $ModelName = $AvailableModels[$CurrentModelIndex]
                    
                    $AiOutputArray = if ($ForceNewSession) { & gemini -m $ModelName "$Instruction" } else { & gemini -m $ModelName --resume latest "$Instruction" }
                    $FullText = $AiOutputArray -join "`n"

                    if ($FullText -match "exhausted your capacity|quota will reset|429|Requested entity was not found") {
                        $CurrentModelIndex = ($CurrentModelIndex + 1) % $AvailableModels.Count
                        $Attempts++; $ForceNewSession = $true
                        Write-Host "Falling back..." -ForegroundColor Cyan
                    } else {
                        $Success = $true; $ForceNewSession = $false
                        
                        $WasApplied = $false
                        $Pattern = 'VIP_MODIFICATION_REQ:\s*([^\n\r]+)\s*\r?\n+```[a-z]*\s*([\s\S]+?)```'
                        if ($FullText -match $Pattern) {
                            $FilePath = $Matches[1].Trim()
                            $NewCode = $Matches[2].Trim()
                            Write-Host ("SYSTEM: Applying surgical update to: " + $FilePath) -ForegroundColor Cyan
                            try {
                                [System.IO.File]::WriteAllText($FilePath, $NewCode, $Utf8NoBom)
                                $WasApplied = $true
                                Write-Host "SYSTEM: Update successful." -ForegroundColor Green
                            } catch {
                                Write-Host ("ERROR: Write failed: " + $_.Exception.Message) -ForegroundColor Red
                            }
                        }

                        $CleanedLines = $AiOutputArray | Where-Object { $_ -notmatch "Loaded cached credentials|Resuming session|I will now|I will begin" }
                        $ReplyText = $CleanedLines -join "`n"
                        
                        Write-Outbox $ReplyText.Trim()
                        Write-Host "DONE: Response beamed to UI." -ForegroundColor Green
                    }
                }
                if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
            }
        } catch {
            Write-Host ("ERROR: bridge loop: " + $_.Exception.Message) -ForegroundColor Red
        }
    }
    Start-Sleep -Seconds 1
}
