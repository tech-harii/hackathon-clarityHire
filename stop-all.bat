@echo off
setlocal

REM Stop all frontend/backend processes started by the launcher
echo Killing frontend (node.exe) processes...
taskkill /F /IM node.exe /T
echo Killing backend (python.exe) processes...
taskkill /F /IM python.exe /T
echo All targeted processes terminated. If some remain, close their windows manually.
pause
