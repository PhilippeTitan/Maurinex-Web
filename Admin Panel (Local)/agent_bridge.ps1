# Maurinex VIP Agent Bridge (v5.5 - Surgical Logic Engine)
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT BRIDGE"
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location $ProjectRoot

# FORCE UTF-8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Utf8NoBom = New-Object System.Text.UTF8Encoding $False

# Model Management
$AvailableModels = @("Auto (Gemini 3)", "Auto (Gemini 2.5)", "gemini-3-pro-preview", "gemini-3-flash-preview", "gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite")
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
                
                                                $InstructionPath = Join-Path $PSScriptRoot "agent_instruction.txt"
                
                                                if (Test-Path $InstructionPath) {
                
                                                    $InstructionTemplate = Get-Content -Path $InstructionPath -Raw -Encoding UTF8
                
                                                    $Instruction = $InstructionTemplate.Replace("{{USER_INPUT}}", $UserCmd)
                
                                                } else {
                
                                                    Write-Host "ERROR: agent_instruction.txt not found!" -ForegroundColor Red
                
                                                    continue
                
                                                }
                
                                                
                
                                                                # DETECT HEAVY TASK (Force fresh session for reliability)
                
                                                
                
                                                                $IsHeavyTask = ($UserCmd -match "VIP_COMMIT_REQUEST")
                
                                                
                
                                                                if ($IsHeavyTask) {
                
                                                
                
                                                                    Write-Host "HEAVY TASK DETECTED: Forcing fresh session context." -ForegroundColor Magenta
                
                                                
                
                                                                }
                
                                                
                
                                                
                
                                                
                
                                                                                # WRITE INSTRUCTION TO FILE FOR PIPING (Avoids CLI Arg limits)
                
                                                
                
                                                
                
                                                
                
                                                                                $TaskInputFile = Join-Path $PSScriptRoot "task_input.txt"
                
                                                
                
                                                
                
                                                
                
                                                                                [System.IO.File]::WriteAllText($TaskInputFile, $Instruction, $Utf8NoBom)
                
                                                
                
                                                
                
                                                
                
                                                                
                
                                                
                
                                                
                
                                                
                
                                                                                $GeminiGlobal = "C:\Users\drato\AppData\Roaming\npm\gemini.cmd"
                
                                                
                
                                                
                
                                                
                
                                                                                
                
                                                
                
                                                
                
                                                
                
                                                                                # PIPING EXECUTION:
                
                                                
                
                                                
                
                                                
                
                                                                                if ($IsHeavyTask -or $ForceNewSession) {
                
                                                
                
                                                
                
                                                
                
                                                                                    # No resume (Fresh context)
                
                                                
                
                                                
                
                                                
                
                                                                                    $AiOutputArray = Get-Content $TaskInputFile -Encoding UTF8 | & $GeminiGlobal --approval-mode yolo
                
                                                
                
                                                
                
                                                
                
                                                                                } else {
                
                                                
                
                                                
                
                                                
                
                                                                                    # Resume session
                
                                                
                
                                                
                
                                                
                
                                                                                    $AiOutputArray = Get-Content $TaskInputFile -Encoding UTF8 | & $GeminiGlobal --approval-mode yolo --resume latest
                
                                                
                
                                                
                
                                                
                
                                                                                }
                
                                                
                
                                                
                
                                                
                
                                                                                
                
                                                
                
                                                
                
                                                
                
                                                                                $FullText = $AiOutputArray -join "`n"
                
                                                
                
                                                
                
                                                
                
                                                                                
                
                                                
                
                                                
                
                                                
                
                                                                                # --- DEBUG: VIEW RAW RESPONSE ---
                
                                                
                
                                                
                
                                                
                
                                                                                Write-Host "--- [DEBUG] RAW AI RESPONSE START ---" -ForegroundColor DarkGray
                
                                                
                
                                                
                
                                                
                
                                                                                Write-Host $FullText -ForegroundColor DarkGray
                
                                                
                
                                                
                
                                                
                
                                                                                Write-Host "--- [DEBUG] RAW AI RESPONSE END ---" -ForegroundColor DarkGray
                
                                                
                
                                                
                
                                                
                
                                                                
                
                                                
                
                                                
                
                                                
                
                                                                                if ($FullText -match "exhausted your capacity|quota will reset|429|Requested entity was not found") {
                
                                                
                
                                                
                
                                                
                
                                                                                    Write-Host "Falling back..." -ForegroundColor Cyan
                
                                                
                
                                                
                
                                                
                
                                                                                    # Since we only have one model path now, we just proceed
                
                                                
                
                                                
                
                                                
                
                                                                                } else {
                
                                                
                
                                                
                
                                                
                
                                                                                    $Success = $true; $ForceNewSession = $false
                
                                                
                
                                                
                
                                                
                
                                                                                    
                
                                                
                
                                                
                
                                                
                
                                                                                    # --- NEW: JSON PATCH LOGIC ---
                
                                                
                
                                                
                
                                                
                
                                                                                    $PatchPattern = 'VIP_PATCH_REQ:\s*\r?\n+```json\s*([\s\S]+?)```'
                
                                                
                
                                                
                
                                                
                
                                                                                    
                
                                                
                
                                                
                
                                                
                
                                                                                    if ($FullText -match $PatchPattern) {
                
                                                
                
                                                
                
                                                
                
                                                                                        $JsonContent = $Matches[1].Trim()
                
                                                
                
                                                
                
                                                
                
                                                                                        Write-Host "SYSTEM: Detect Patch Request. Payload size: $($JsonContent.Length) chars." -ForegroundColor Cyan
                
                                                
                
                                                
                
                                                
                
                                                                                        
                
                                                
                
                                                
                
                                                
                
                                                                                        try {
                
                                                
                
                                                
                
                                                
                
                                                                                            # Validate JSON in PowerShell before sending
                
                                                
                
                                                
                
                                                
                
                                                                                            $Payload = $JsonContent | ConvertFrom-Json
                
                                                
                
                                                
                
                                                
                
                                                                                            
                
                                                
                
                                                
                
                                                
                
                                                                                            # Send to Backend API with FORCED UTF-8
                
                                                
                
                                                
                
                                                
                
                                                                                            $Body = @{ patches = $Payload } | ConvertTo-Json -Depth 10
                
                                                
                
                                                
                
                                                
                
                                                                                            $Uri = "http://localhost:3000/api/patch-translations"
                
                                                
                
                                                
                
                                                
                
                                                                                            
                
                                                
                
                                                
                
                                                
                
                                                                                            # Standard trick to force UTF-8 in Invoke-RestMethod (PS 5.1)
                
                                                
                
                                                
                
                                                
                
                                                                                            $BodyBytes = [System.Text.Encoding]::UTF8.GetBytes($Body)
                
                                                
                
                                                
                
                                                
                
                                                                                            $ApiResponse = Invoke-RestMethod -Uri $Uri -Method Post -Body $BodyBytes -ContentType "application/json; charset=utf-8"
                
                                                
                
                                                
                
                                                
                
                                                                                            
                
                                                
                
                                                
                
                                                
                
                                                                                            if ($ApiResponse.success) {
                
                                                
                
                                                
                
                                                
                
                                                                                                Write-Host "SYSTEM: Patch applied successfully via Server API." -ForegroundColor Green
                
                                                
                
                                                
                
                                                
                
                                                                                                Write-Host ("GIT: " + $ApiResponse.git.output) -ForegroundColor DarkGray
                
                                                
                
                                                
                
                                                
                
                                                                                            } else {
                
                                                
                
                                                
                
                                                
                
                                                                                                Write-Host ("ERROR: Server rejected patch: " + $ApiResponse.error) -ForegroundColor Red
                
                                                
                
                                                
                
                                                
                
                                                                                            }
                
                                                
                
                                                
                
                                                
                
                                                                                        } catch {
                
                                                
                
                                                
                
                                                
                
                                                                                            Write-Host ("ERROR: Patch processing failed: " + $_.Exception.Message) -ForegroundColor Red
                
                                                
                
                                                
                
                                                
                
                                                                                        }
                
                                                
                
                                                
                
                                                
                
                                                                                    }
                
                                                
                
                                                
                
                                                
                
                                                                
                
                                                
                
                                                
                
                                                
                
                                                                                    $CleanedLines = $AiOutputArray | Where-Object { $_ -notmatch "Loaded cached credentials|Resuming session|I will now|I will begin" }
                
                                                
                
                                                
                
                                                
                
                                                                                    $ReplyText = $CleanedLines -join "`n"
                
                                                
                
                                                
                
                                                
                
                                                                                    
                
                                                
                
                                                
                
                                                
                
                                                                                    Write-Outbox $ReplyText.Trim()
                
                                                
                
                                                
                
                                                
                
                                                                                    Write-Host "DONE: Response beamed to UI." -ForegroundColor Green
                
                                                
                
                                                
                
                                                
                
                                                                                }
                
                                                
                
                                                
                
                                                
                
                                                                                if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
                
                                                
                
                                                
                
                                                
                
                                                                            }
                
                                                
                
                                                
                
                                                
                
                                                                        } catch {
            Write-Host ("ERROR: bridge loop: " + $_.Exception.Message) -ForegroundColor Red
        }
    }
    Start-Sleep -Seconds 1
}
