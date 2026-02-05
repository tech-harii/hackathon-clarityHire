@echo off
setlocal

REM Kill Frontend (node) and Backend (python) processes started by run-frontend.bat
echo Killing Frontend (node.exe) and Backend (python.exe) processes...
taskkill /F /IM node.exe /T
taskkill /F /IM python.exe /T
echo Done. If processes persist, you may need to close any remaining windows manually.
pause
