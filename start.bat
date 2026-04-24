@echo off
title Colony Complaints System
echo Starting Colony Complaints System...
echo.

cd /d "%~dp0"

:: Start the server in background
start /b node server.js

:: Wait for server to be ready
timeout /t 3 /nobreak >nul

:: Open browser
start http://localhost:3000

echo.
echo Colony Complaints is running!
echo Close this window to stop the server.
echo.
pause
