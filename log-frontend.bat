@echo off
setlocal

REM Minimal Windows batch to run the frontend dev server and log output to a file while also printing to console
REM This script assumes the frontend dependencies are already installed.

set "REPO_ROOT=%~dp0" 
set "FRONTEND_DIR=%REPO_ROOT%frontend" 
set "LOGFILE=%FRONTEND_DIR%\frontend.log" 

if not exist "%FRONTEND_DIR%" (
  echo Frontend directory not found: %FRONTEND_DIR%
  pause
  goto :eof
)

cd /d "%FRONTEND_DIR%"
echo Logging frontend output to "%LOGFILE%"

powershell -NoProfile -Command "& { npm run dev 2>&1 | Tee-Object -FilePath '$LOGFILE' }"

echo Frontend dev server exited.
pause
