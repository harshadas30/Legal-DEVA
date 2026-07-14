@echo off
:: ─────────────────────────────────────────────────────────────
::  NAYA DEVA — Windows Setup & Launch Script
::  Usage: Double-click start-all.bat or run from cmd/powershell
:: ─────────────────────────────────────────────────────────────

title NAYA DEVA Portal Setup & Startup

echo ==========================================================
echo           NAYA DEVA Setup ^& Relaunch Script (Windows)
echo ==========================================================

:: 1. Install Node dependencies
echo 📦 Installing root workspace dependencies...
call npm install
echo 📦 Installing frontend dependencies...
cd frontend
call npm install
cd ..
echo 📦 Installing backend dependencies...
cd backend
call npm install
cd ..

:: 2. Setup Python environment and dependencies
echo 🐍 Setting up Python Virtual Environment...
if not exist "venv" (
    python -m venv venv
)

:: Activate virtual environment and install packages
echo 📥 Installing python packages...
call venv\Scripts\activate.bat
python -m pip install --upgrade pip
pip install -r python-rag-service\requirements.txt

:: 3. Build frontend for production serving
echo 🏗️ Building Frontend React application...
cd frontend
call npm run build
cd ..

echo ==========================================================
echo   ✅ Setup complete.
echo   🚀 Starting all services (Port 3001 Node ^& Port 3002 Python RAG)...
echo   🌍 Access the portal directly on: http://localhost:3001
echo ==========================================================

:: Run concurrently
npm run dev:all
pause
