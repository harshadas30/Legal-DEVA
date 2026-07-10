#!/bin/bash
# ─────────────────────────────────────────────────────────────
#  Legal DEVA — Production & Development Start Script
#  Usage: bash start-all.sh
# ─────────────────────────────────────────────────────────────

# Navigate to script directory
cd "$(dirname "$0")"

echo "=========================================================="
echo "          Legal DEVA Setup & Relaunch Script"
echo "=========================================================="

# 1. Install Node dependencies
echo "📦 Installing root dependencies..."
npm install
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
pip install -r requirements.txt

# 3. Build frontend for production serving (highly recommended for deployment)
echo "🏗️ Building Frontend React application..."
npm run build

echo "=========================================================="
echo "  ✅ Setup complete."
echo "  🚀 Starting all services (Port 3001 Node & Port 3002 Python RAG)..."
echo "  🌍 Access the portal directly on: http://localhost:3001"
echo "=========================================================="

# Run Node (which hosts frontend + API) and Python RAG concurrently
npm run dev:all
