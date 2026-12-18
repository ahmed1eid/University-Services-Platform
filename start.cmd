@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20+ is required. Install it from https://nodejs.org
  pause
  exit /b 1
)

node "%~dp0start.mjs" %*
if errorlevel 1 (
  echo.
  echo The launcher exited with an error. See the messages above.
  pause
)
endlocal
