@echo off
:: ─────────────────────────────────────────────────────────────────────────────
:: RakHacK SESF — Full Stack Launcher (Windows CMD)
:: Double-click this file OR run from any CMD window
:: ─────────────────────────────────────────────────────────────────────────────

title RakHacK SESF Launcher
color 0A

echo.
echo  ██████╗  █████╗ ██╗  ██╗██╗  ██╗ █████╗  ██████╗██╗  ██╗
echo  ██╔══██╗██╔══██╗██║ ██╔╝██║  ██║██╔══██╗██╔════╝██║ ██╔╝
echo  ██████╔╝███████║█████╔╝ ███████║███████║██║     █████╔╝
echo  ██╔══██╗██╔══██║██╔═██╗ ██╔══██║██╔══██║██║     ██╔═██╗
echo  ██║  ██║██║  ██║██║  ██╗██║  ██║██║  ██║╚██████╗██║  ██╗
echo  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝
echo               SESF — Phishing Simulation Framework
echo.

:: ── Step 1: MongoDB ──────────────────────────────────────────────────────────
echo [1/3] Starting MongoDB (Docker)...
docker start mongodb 2>nul || (
    echo     Container not found. Creating new MongoDB container...
    docker run -d --name mongodb -p 27017:27017 mongo
)
echo     MongoDB is up on port 27017.
echo.

:: ── Step 2: Backend ──────────────────────────────────────────────────────────
echo [2/3] Opening Backend terminal (FastAPI on port 8000)...
start "RakHacK - Backend [port 8000]" cmd /k "color 0A && cd /d "d:\Phishing Framework\RakHacK_SESF\backend" && echo. && echo  [BACKEND] FastAPI starting... && echo. && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"
echo.

:: Give backend a moment to start
timeout /t 3 /nobreak >nul

:: ── Step 3: Frontend ─────────────────────────────────────────────────────────
echo [3/3] Opening Frontend terminal (React/Vite on port 5173)...
start "RakHacK - Frontend [port 5173]" cmd /k "color 0B && cd /d "d:\Phishing Framework\RakHacK_SESF\frontend" && echo. && echo  [FRONTEND] Vite starting... && echo. && npm run dev"
echo.

:: Give frontend a moment
timeout /t 4 /nobreak >nul

:: ── Open browser ─────────────────────────────────────────────────────────────
echo Opening app in browser...
start http://localhost:5173

:: ── Done ─────────────────────────────────────────────────────────────────────
echo.
echo ============================================
echo   RakHacK SESF is starting up!
echo ============================================
echo.
echo   Frontend  --^>  http://localhost:5173
echo   Backend   --^>  http://localhost:8000
echo   API Docs  --^>  http://localhost:8000/docs
echo.
echo   Login:  admin_test@rakhack.local
echo   Pass:   SuperSecretPassword123!
echo.
echo   Two new terminal windows have opened.
echo   Press Ctrl+C in each one to stop servers.
echo.
pause
