#!/bin/bash
# ─────────────────────────────────────────────────────────────
#  NAYA DEVA — Production & Development Start Script
#  Usage: bash start-all.sh
# ─────────────────────────────────────────────────────────────

# Navigate to script directory
cd "$(dirname "$0")"

echo "=========================================================="
echo "          NAYA DEVA Setup & Relaunch Script"
echo "=========================================================="

# 1. Install Node dependencies
echo "📦 Installing root workspace dependencies..."
npm install
echo "📦 Installing frontend dependencies..."
cd frontend && npm install && cd ..
echo "📦 Installing backend dependencies..."
cd backend && npm install && cd ..

# 2. Setup Python environment and dependencies
echo "🐍 Setting up Python Virtual Environment..."
if [ ! -d "venv" ]; then
    python3 -m venv venv || python -m venv venv
fi

# Activate virtual environment
source venv/bin/activate || source venv/Scripts/activate

echo "📥 Installing python packages..."
pip install --upgrade pip
pip install -r python-rag-service/requirements.txt

# 3. Build frontend for production serving (highly recommended for deployment)
echo "🏗️ Building Frontend React application..."
cd frontend && npm run build && cd ..

echo "=========================================================="
echo "  ✅ Setup complete."
echo "  🚀 Starting all services (Port 3001 Node & Port 3002 Python RAG)..."
echo "  🌍 Access the portal directly on: http://localhost:3001"
echo "=========================================================="

# Run Node (which hosts frontend + API) and Python RAG concurrently
npm run dev:all
