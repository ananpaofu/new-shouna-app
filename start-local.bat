@echo off
cd /d "%~dp0"

set "NODE_EXE=C:\Program Files\Lenovo\AIAgent\mcp\node-v24.18.0-win-x64\node.exe"
if not exist "%NODE_EXE%" set "NODE_EXE=node"

echo Starting Xunji local server at http://localhost:8000/
echo Press Ctrl+C to stop.
echo.

"%NODE_EXE%" scripts/serve.mjs

if errorlevel 1 (
  echo.
  echo Failed to start. Make sure Node.js is installed.
  pause
)
