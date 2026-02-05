@echo off
REM Frontend: Install deps and start Vite dev server
echo Installing dependencies...
cd /d %~dp0
npm install
echo Starting frontend development server (Vite)...
npm run dev
