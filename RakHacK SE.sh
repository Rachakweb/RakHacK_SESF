#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────────────────────────
# RakHacK SESF — Full Stack Launcher (Git Bash / WSL)
# Usage: bash start.sh
# ─────────────────────────────────────────────────────────────────────────────

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$SCRIPT_DIR/backend"
FRONTEND_DIR="$SCRIPT_DIR/frontend"

GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}"
echo "  ██████╗  █████╗ ██╗  ██╗██╗  ██╗ █████╗  ██████╗██╗  ██╗"
echo "  ██╔══██╗██╔══██╗██║ ██╔╝██║  ██║██╔══██╗██╔════╝██║ ██╔╝"
echo "  ██████╔╝███████║█████╔╝ ███████║███████║██║     █████╔╝ "
echo "  ██╔══██╗██╔══██║██╔═██╗ ██╔══██║██╔══██║██║     ██╔═██╗ "
echo "  ██║  ██║██║  ██║██║  ██╗██║  ██║██║  ██║╚██████╗██║  ██╗"
echo "  ╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝"
echo "               SESF — Phishing Simulation Framework"
echo -e "${NC}"

# ── Step 1: MongoDB ───────────────────────────────────────────────────────────
echo -e "${YELLOW}[1/3] Starting MongoDB...${NC}"
if docker ps --filter "name=mongodb" --format "{{.Names}}" | grep -q "mongodb"; then
    echo -e "${GREEN}  ✔ MongoDB already running.${NC}"
elif docker ps -a --filter "name=mongodb" --format "{{.Names}}" | grep -q "mongodb"; then
    docker start mongodb
    echo -e "${GREEN}  ✔ MongoDB started.${NC}"
else
    echo "  Creating new MongoDB container..."
    docker run -d --name mongodb -p 27017:27017 mongo
    echo -e "${GREEN}  ✔ MongoDB created and started.${NC}"
fi

sleep 1

# ── Step 2: Backend ───────────────────────────────────────────────────────────
echo -e "${YELLOW}[2/3] Starting FastAPI Backend on port 8000...${NC}"

if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" || "$OSTYPE" == "win32" ]]; then
    # Git Bash on Windows — open new terminal window
    start "" bash -c "cd '$BACKEND_DIR' && echo 'Starting backend...' && python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000; exec bash"
else
    # Linux / macOS / WSL — open in background & log
    cd "$BACKEND_DIR"
    python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 > /tmp/rakhack_backend.log 2>&1 &
    BACKEND_PID=$!
    echo -e "${GREEN}  ✔ Backend started (PID: $BACKEND_PID). Logs: /tmp/rakhack_backend.log${NC}"
    cd "$SCRIPT_DIR"
fi

sleep 2

# ── Step 3: Frontend ──────────────────────────────────────────────────────────
echo -e "${YELLOW}[3/3] Starting React Frontend on port 5173...${NC}"

if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" || "$OSTYPE" == "win32" ]]; then
    # Git Bash on Windows — open new terminal window
    start "" bash -c "cd '$FRONTEND_DIR' && echo 'Starting frontend...' && npm run dev; exec bash"
else
    # Linux / macOS / WSL
    cd "$FRONTEND_DIR"
    npm run dev > /tmp/rakhack_frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo -e "${GREEN}  ✔ Frontend started (PID: $FRONTEND_PID). Logs: /tmp/rakhack_frontend.log${NC}"
    cd "$SCRIPT_DIR"
fi

sleep 3

# ── Done ──────────────────────────────────────────────────────────────────────
echo ""
echo -e "${GREEN}════════════════════════════════════════════${NC}"
echo -e "${GREEN}  RakHacK SESF is running!${NC}"
echo -e "${GREEN}════════════════════════════════════════════${NC}"
echo ""
echo -e "  🌐 Frontend  →  ${GREEN}http://localhost:5173${NC}"
echo -e "  ⚙️  Backend   →  ${GREEN}http://localhost:8000${NC}"
echo -e "  📖 API Docs  →  ${GREEN}http://localhost:8000/docs${NC}"
echo ""
echo -e "  🔑 Login: admin_test@rakhack.local / SuperSecretPassword123!"
echo ""
echo -e "${YELLOW}  Press Ctrl+C in each terminal window to stop servers.${NC}"
