@echo off
setlocal
cd /d "%~dp0"
set "runner=python"
if exist ".venv\Scripts\python.exe" set "runner=.venv\Scripts\python.exe"
"%runner%" --version >nul 2>&1
if errorlevel 1 set "runner=py"
"%runner%" -c "import django; assert django.VERSION >= (5, 2)" >nul 2>&1
if errorlevel 1 (
    echo Eeg README.md si aad u rakibto Python iyo Django.
    pause
    exit /b 1
)
"%runner%" manage.py check
if errorlevel 1 (
    pause
    exit /b 1
)
if /i "%~1"=="--check" exit /b 0
echo Fur http://127.0.0.1:8000/ marka server-ku bilowdo.
"%runner%" manage.py runserver 127.0.0.1:8000
pause
