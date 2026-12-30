@echo off
rem Double-click to start Eyebright on Windows.
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Eyebright needs Node. Get it at https://nodejs.org, then open this file again.
  pause
  exit /b 1
)
node server\start.mjs --open
pause
