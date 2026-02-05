@echo off
echo ============================================
echo ClarityHire Database Startup Script
echo ============================================

REM Check if MongoDB is installed
where mongod >nul 2>nul
if %errorlevel% neq 0 (
    echo MongoDB not found in PATH.
    echo Please install MongoDB or add it to your PATH.
    echo.
    echo Download MongoDB from: https://www.mongodb.com/try/download/community
    echo.
    goto :start_backend
)

REM Start MongoDB
echo Starting MongoDB...
start "MongoDB" /B mongod --dbpath "%USERPROFILE%\data\db" --logpath "%USERPROFILE%\data\log\mongod.log"

echo MongoDB starting in background...
echo Data directory: %USERPROFILE%\data\db
echo Log directory: %USERPROFILE%\data\log
echo.

REM Create data directories if they don't exist
if not exist "%USERPROFILE%\data\db" mkdir "%USERPROFILE%\data\db" >nul 2>nul
if not exist "%USERPROFILE%\data\log" mkdir "%USERPROFILE%\data\log" >nul 2>nul

echo Waiting for MongoDB to start...
timeout /t 3 /nobreak >nul

echo MongoDB should be running on: mongodb://localhost:27017
echo.

:start_backend
echo ============================================
echo Starting Backend Server...
echo ============================================
echo.

REM Navigate to backend directory
cd /d "%~dp0backend"

REM Check if virtual environment exists
if exist ".venv\Scripts\activate.bat" (
    echo Activating virtual environment...
    call .venv\Scripts\activate.bat
) else (
    echo Virtual environment not found. Using system Python.
)

REM Install dependencies if needed
if not exist "requirements.txt" (
    echo requirements.txt not found. Skipping dependency installation.
) else (
    echo Checking dependencies...
    pip install -q -r requirements.txt 2>nul
)

echo.
echo Starting FastAPI backend...
echo Backend will be available at: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.

REM Start the backend server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

echo.
echo ============================================
echo Servers started!
echo ============================================
echo Frontend: http://localhost:5173
echo Backend:  http://localhost:8000
echo MongoDB:  mongodb://localhost:27017
echo.
echo Press Ctrl+C to stop the servers.
pause
