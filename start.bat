@echo off
cd /d "%~dp0"
title Model Holder
chcp 65001 >nul
rem Optional: start.bat 8790  (use this port)
if not "%~1"=="" set LLMVAULT_PORT=%~1
where py >nul 2>nul
if %errorlevel%==0 (
  py -3 server.py
  goto end
)
where python >nul 2>nul
if %errorlevel%==0 (
  python server.py
  goto end
)
echo Python was not found. Please install Python 3.13 or later from https://www.python.org/
:end
echo.
pause
