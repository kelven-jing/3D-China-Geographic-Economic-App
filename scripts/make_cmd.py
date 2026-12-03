import os

bat_content = """@echo off
setlocal
cd /d "%~dp0"

title China GeoEcon Pulse - Local Server

echo ========================================================
echo   China GeoEcon Pulse - Starting Local Server
echo ========================================================
echo.

:: 1. Check if port 8899 is already listening
netstat -ano | findstr ":8899 " >nul 2>&1
if not errorlevel 1 (
    echo [INFO] Port 8899 is already active! Opening browser directly...
    start http://127.0.0.1:8899/
    timeout /t 2 >nul
    exit /b 0
)

:: 2. Launch browser asynchronously after 1 second
start "" cmd /c "timeout /t 1 >nul && start http://127.0.0.1:8899/"

:: 3. Start Python HTTP Server
echo [1/2] Starting Python HTTP Server on port 8899...
echo Access URL: http://127.0.0.1:8899/
echo.
echo [2/2] Browser will open automatically. Keep this window open.
echo --------------------------------------------------------

python -m http.server 8899 --bind 127.0.0.1 --directory "%~dp0public"

if errorlevel 1 (
    echo.
    echo [ERROR] Failed to start server.
    pause
)
"""

with open(r'd:\AI_tools\china-geoecon-pulse\启动地图.cmd', 'w', encoding='ascii') as f:
    f.write(bat_content)

print('Successfully written ASCII 启动地图.cmd')
