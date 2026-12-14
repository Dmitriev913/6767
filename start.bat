@echo off
chcp 65001 >nul
cd /d "%~dp0"
title АЭС ВВЭР-1200 — Локальный сервер

echo ==================================================
echo   Запуск образовательного портала АЭС ВВЭР-1200
echo ==================================================
echo.
echo   На этом ПК: http://localhost:6767/index.html
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /R /C:"IPv4.*192\.168\." /C:"IPv4.*10\."') do (
    for /f "tokens=* delims= " %%b in ("%%a") do (
        echo   В Wi-Fi сети: http://%%b:6767/index.html
    )
)
echo.
echo   Чтобы остановить сервер, закройте это окно или нажмите Ctrl+C.
echo ==================================================
echo.

start "" "http://localhost:6767/index.html"
python -m http.server 6767 --bind 0.0.0.0

if errorlevel 1 (
    echo.
    echo [Ошибка] Не найден Python или порт 6767 уже занят.
    pause
)
