# ================================
# Python 3.11 + LibreTranslate Test
# ================================

$ErrorActionPreference = "Stop"

# Paths
$ProjectPath = "C:\MAURINEX\Maurinex Web\LibreTranslate-main\LibreTranslate-main"
$PythonInstaller = "$env:TEMP\python311.exe"
$PythonUrl = "https://www.python.org/ftp/python/3.11.9/python-3.11.9-amd64.exe"

Write-Host "== Downloading Python 3.11 installer =="
Invoke-WebRequest -Uri $PythonUrl -OutFile $PythonInstaller

Write-Host "== Installing Python 3.11 (silent) =="
Start-Process -FilePath $PythonInstaller -ArgumentList `
    "/quiet InstallAllUsers=0 PrependPath=1 Include_test=0" `
    -Wait

Write-Host "== Verifying Python 3.11 =="
py -3.11 --version

Write-Host "== Moving to LibreTranslate project =="
Set-Location $ProjectPath

Write-Host "== Creating virtual environment =="
py -3.11 -m venv venv

Write-Host "== Activating virtual environment =="
& ".\venv\Scripts\Activate.ps1"

Write-Host "== Upgrading pip =="
python -m pip install --upgrade pip

Write-Host "== Installing LibreTranslate dependencies =="
pip install `
    argostranslate `
    flask `
    flask-babel `
    flask-limiter `
    flask-swagger `
    flask-swagger-ui `
    prometheus-client

Write-Host "== Attempting to start LibreTranslate server =="
python main.py

Write-Host "== Script completed =="
