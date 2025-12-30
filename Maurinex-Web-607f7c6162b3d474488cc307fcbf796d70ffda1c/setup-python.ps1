# PowerShell Script to Download and Install Python 3.8

# --- Configuration ---
$pythonVersion = "3.8.10"
$installerUrl = "https://www.python.org/ftp/python/3.8.10/python-3.8.10-amd64.exe"
$outputFile = "$env:TEMP\python-3.8.10-installer.exe"

# --- Script ---

Write-Host "Starting Python 3.8.10 setup for Netlify Dev..."

# 1. Download the Python Installer
Write-Host "Downloading Python 3.8 installer from $installerUrl..."
try {
    Invoke-WebRequest -Uri $installerUrl -OutFile $outputFile -UseBasicParsing
    Write-Host "Download complete."
}
catch {
    Write-Error "Failed to download Python installer. Error: $_"
    exit 1
}

# 2. Run the Python Installer
Write-Host "Running Python installer silently. This will add Python to your system PATH."
Write-Host "Please approve the User Account Control (UAC) prompt if it appears."
$installArgs = "/quiet InstallAllUsers=1 PrependPath=1"

try {
    # Start the installer and wait for it to complete.
    $process = Start-Process -FilePath $outputFile -ArgumentList $installArgs -Wait -PassThru
    
    if ($process.ExitCode -ne 0) {
        Write-Error "Python installation failed with exit code: $($process.ExitCode)"
        # Clean up the installer
        Remove-Item $outputFile -ErrorAction SilentlyContinue
        exit 1
    }
    
    Write-Host "Python 3.8.10 has been successfully installed."
}
catch {
    Write-Error "An exception occurred while trying to run the installer. Error: $_"
    exit 1
}
finally {
    # 3. Clean up the installer
    Write-Host "Cleaning up downloaded installer..."
    Remove-Item $outputFile -ErrorAction SilentlyContinue
}

# --- IMPORTANT NEXT STEPS ---
Write-Host -ForegroundColor Green @"

================================================================================
                                ACTION REQUIRED
================================================================================

Python 3.8 is installed, but you must now create a new virtual environment.

1.  **CLOSE** this terminal window.
2.  **OPEN A NEW TERMINAL** (This is critical for the PATH changes to apply).
3.  Navigate back to your project directory:
    cd ""$PSScriptRoot""
4.  Remove the old, broken virtual environment:
    Remove-Item -Recurse -Force .venv
5.  Create a new virtual environment using Python 3.8:
    python -m venv .venv
6.  Activate the new environment and install dependencies:
    .venv\Scripts\activate
    pip install -r requirements.txt
7.  Finally, run Netlify Dev again:
    netlify dev

================================================================================
"@
