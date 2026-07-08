#!/bin/bash
# ─────────────────────────────────────────────────────────────
#  Legal DEVA — Backend Restart Script
#  Run from project root: bash start-backend.sh
# ─────────────────────────────────────────────────────────────

cd "$(dirname "$0")"

echo ""
echo "╔══════════════════════════════════════════════════╗"
echo "║        Legal DEVA — Backend Restart              ║"
echo "╚══════════════════════════════════════════════════╝"

# ── Kill whatever is on port 3001 ──
PORT_PID=$(lsof -ti :3001 2>/dev/null)
if [ -n "$PORT_PID" ]; then
  echo "  → Killing old process on port 3001 (PID: $PORT_PID)..."
  kill -9 $PORT_PID 2>/dev/null
  sleep 1
  echo "  → Killed."
else
  echo "  → Port 3001 is free."
fi

# ── Start the updated server ──
echo ""
echo "  → Starting Node backend (server.js with Gemini fallback)..."
echo ""
node backend/server.js
