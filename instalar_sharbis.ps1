$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

Write-Host "=== Instalador de SHARBIS para Windows ===" -ForegroundColor Cyan
if (-not (Get-Command py -ErrorAction SilentlyContinue)) {
    throw "No encuentro el lanzador py de Python. Instalá Python 3.11 o superior y marcá Add Python to PATH."
}

if (-not (Test-Path ".venv")) {
    py -3 -m venv .venv
}
$Python = Join-Path $Root ".venv\Scripts\python.exe"
& $Python -m pip install --upgrade pip
& $Python -m pip install -r requirements.txt

$Models = Join-Path $Root "models"
$ModelPath = Join-Path $Models "vosk-model-small-es-0.42"
if (-not (Test-Path $ModelPath)) {
    New-Item -ItemType Directory -Force -Path $Models | Out-Null
    $Zip = Join-Path $Models "vosk-model-small-es-0.42.zip"
    Write-Host "Descargando modelo de voz en español (~39 MB)..."
    Invoke-WebRequest -Uri "https://alphacephei.com/vosk/models/vosk-model-small-es-0.42.zip" -OutFile $Zip
    Expand-Archive -Path $Zip -DestinationPath $Models -Force
    Remove-Item $Zip
}
Write-Host ""
Write-Host "Instalación de dependencias y reconocimiento de voz terminada." -ForegroundColor Green
Write-Host "Falta instalar Ollama y ejecutar: ollama pull llama3.2"
Write-Host "Después iniciá SHARBIS con iniciar_sharbis.bat"
