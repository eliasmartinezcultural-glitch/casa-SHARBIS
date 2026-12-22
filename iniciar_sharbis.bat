@echo off
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo Primero ejecuta instalar_sharbis.ps1
  pause
  exit /b 1
)
".venv\Scripts\python.exe" sharbis.py
pause
