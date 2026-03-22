# Maurinex VIP Agent Bridge (v5.5 - Surgical Logic Engine)
$Host.UI.RawUI.WindowTitle = "MAURINEX VIP AGENT BRIDGE"
$ProjectRoot = "C:\MAURINEX\Maurinex Web"
Set-Location $ProjectRoot

# FORCE UTF-8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Utf8NoBom = New-Object System.Text.UTF8Encoding $False

# Model Management
$ForceNewSession = $false

Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "   MAURINEX VIP AGENT BRIDGE ACTIVE    " -ForegroundColor Magenta
Write-Host "---------------------------------------" -ForegroundColor Magenta
Write-Host "[MODE] Persona: Senior CLI Engineer" -ForegroundColor Green

$Inbox = Join-Path $PSScriptRoot "shadow_inbox.json"
$Outbox = Join-Path $PSScriptRoot "shadow_outbox.json"

function Write-Outbox($replyText, $status = "replied", $activity = $null) {
    $Output = @{
        status = $status
        reply = $replyText
        activity = $activity
        timestamp = (Get-Date).ToString("o")
    } | ConvertTo-Json
    $TempFile = $Outbox + ".tmp"
    [System.IO.File]::WriteAllText($TempFile, $Output, $Utf8NoBom)
    Move-Item -Path $TempFile -Destination $Outbox -Force
}

function Write-Activity($msg) {
    Write-Host "[ACTIVITY] $msg" -ForegroundColor Cyan
    Write-Outbox "" "activity" $msg
}

Write-Outbox "VIP UPLINK: READY. Waiting for input..."

$HeartbeatFile = Join-Path $PSScriptRoot "heartbeat.json"

while($true) {
    # 1. Life-Link check: Is the server still there?
    # If we can't ping port 3000, we've been orphaned.
    try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $connection = $tcp.BeginConnect("localhost", 3000, $null, $null)
        $wait = $connection.AsyncWaitHandle.WaitOne(500, $false)
        if (-not $wait) { exit } # Server lost, self-destruct
        $tcp.EndConnect($connection)
        $tcp.Close()
    } catch { exit }

    # 2. Pulse heartbeat
    $Heartbeat = @{ timestamp = (Get-Date).ToString("o") } | ConvertTo-Json
    [System.IO.File]::WriteAllText($HeartbeatFile, $Heartbeat, $Utf8NoBom)

    if (Test-Path $Inbox) {
        try {
            $rawContent = Get-Content $Inbox -Raw -Encoding UTF8
            $Data = $rawContent | ConvertFrom-Json
            
            if ($Data.status -eq "awaiting_agent") {
                $UserCmd = $Data.command
                Write-Activity "Processing Task: $UserCmd"
                
                # --- SYSTEM PING HANDLER (Instant Reply) ---
                if ($UserCmd -eq "__SYSTEM_PING__") {
                    Write-Activity "Replying PONG."
                    Write-Outbox "__SYSTEM_PONG__"
                    
                    # Reset inbox
                    $Data.status = "processed"
                    [System.IO.File]::WriteAllText($Inbox, ($Data | ConvertTo-Json), $Utf8NoBom)
                    if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
                    continue
                }

                $Data.status = "processing"
                [System.IO.File]::WriteAllText($Inbox, ($Data | ConvertTo-Json), $Utf8NoBom)

                Write-Activity "VIP Agent is thinking..."
                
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
                    Write-Activity "Heavy task detected. Starting fresh session."
                }

                # WRITE INSTRUCTION TO FILE FOR PIPING (Avoids CLI Arg limits)
                $TaskInputFile = Join-Path $PSScriptRoot "task_input.txt"
                [System.IO.File]::WriteAllText($TaskInputFile, $Instruction, $Utf8NoBom)

                $GeminiGlobal = "C:\Users\drato\AppData\Roaming\npm\gemini.cmd"
                
                # MODEL FALLBACK LIST (Prioritize user preferences)
                $ModelsToTry = @(
                    "Auto (Gemini 3)", 
                    "Auto (Gemini 2.5)", 
                    "gemini-3-pro-preview", 
                    "gemini-3-flash-preview", 
                    "gemini-2.5-pro", 
                    "gemini-2.5-flash", 
                    "gemini-2.5-flash-lite",
                    "gemini-1.5-pro",
                    "gemini-1.5-flash"
                )
                $AiOutputArray = $null
                $Success = $false

                foreach ($ModelName in $ModelsToTry) {
                    Write-Activity "Attempting model: $ModelName"
                    
                    # PIPING EXECUTION:
                    if ($IsHeavyTask -or $ForceNewSession) {
                        $AiOutputArray = Get-Content $TaskInputFile -Encoding UTF8 | & $GeminiGlobal --approval-mode yolo --model "$ModelName"
                    } else {
                        $AiOutputArray = Get-Content $TaskInputFile -Encoding UTF8 | & $GeminiGlobal --approval-mode yolo --resume latest --model "$ModelName"
                    }
                    
                    $FullText = $AiOutputArray -join "`n"
                    
                    if ($FullText -match "exhausted your capacity|quota will reset|429|Requested entity was not found|Trying to reach .* \(Attempt 3/3\)") {
                        Write-Activity "Model $ModelName failed. Trying fallback..."
                        continue
                    } else {
                        $Success = $true
                        break
                    }
                }

                if (-not $Success) {
                    Write-Activity "CRITICAL: All models failed to respond."
                    Write-Outbox "ERROR: All Gemini models currently unreachable or quota exhausted." "error"
                } else {
                    # --- NEW: JSON PATCH LOGIC ---
                    $PatchPattern = 'VIP_PATCH_REQ:\s*\r?\n+```json\s*([\s\S]+?)```'
                    
                    if ($FullText -match $PatchPattern) {
                        Write-Activity "Parsing JSON Patch..."
                        $JsonContent = $Matches[1].Trim()
                        
                        try {
                            # Validate JSON in PowerShell before sending
                            $Payload = $JsonContent | ConvertFrom-Json
                            
                            Write-Activity "Applying patch to server..."
                            # Send to Backend API with FORCED UTF-8
                            $Body = @{ patches = $Payload } | ConvertTo-Json -Depth 10
                            $Uri = "http://localhost:3000/api/patch-translations"
                            
                            $BodyBytes = [System.Text.Encoding]::UTF8.GetBytes($Body)
                            $ApiResponse = Invoke-RestMethod -Uri $Uri -Method Post -Body $BodyBytes -ContentType "application/json; charset=utf-8"
                            
                            if ($ApiResponse.success) {
                                Write-Activity "Patch applied. Git push initiated."
                            } else {
                                Write-Activity "ERROR: Server rejected patch."
                            }
                        } catch {
                            Write-Activity "ERROR: Patch processing failed."
                        }
                    }

                    $CleanedLines = $AiOutputArray | Where-Object { $_ -notmatch "Loaded cached credentials|Resuming session|I will now|I will begin" }
                    $ReplyText = $CleanedLines -join "`n"
                    
                    Write-Outbox $ReplyText.Trim()
                    Write-Activity "Response sent to UI."
                }
                if (Test-Path $Inbox) { Remove-Item $Inbox -Force }
            }
        } catch {
            Write-Host ("ERROR: bridge loop: " + $_.Exception.Message) -ForegroundColor Red
        }
    }
    Start-Sleep -Seconds 1
}
