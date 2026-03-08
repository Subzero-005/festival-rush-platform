#!/usr/bin/env bash
# =======================================================
# Festival Rush Platform - Initial Setup Script
# =======================================================
set -euo pipefail

echo "🛍️  Festival Rush Platform - Setup"
echo "===================================="

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 18+ is required. Found: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected."

# Check Docker
if command -v docker &> /dev/null; then
    echo "✅ Docker $(docker --version | awk '{print $3}' | tr -d ',') detected."
else
    echo "⚠️  Docker not found. Docker is required for running services."
fi

# Create .env from example
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Created .env from .env.example"
    echo "⚠️  Please edit .env with your actual configuration values."
else
    echo "ℹ️  .env file already exists. Skipping."
fi

# Create logs directory
mkdir -p backend/logs
echo "✅ Created logs directory."

# Install backend dependencies
echo ""
echo "📦 Installing backend dependencies..."
cd backend && npm install && cd ..
echo "✅ Backend dependencies installed."

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd frontend && npm install && cd ..
echo "✅ Frontend dependencies installed."

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your database credentials and API keys."
echo "  2. Run 'make dev' to start all services with Docker Compose."
echo "  3. Run 'make seed' to populate the database with sample data."
echo "  4. Visit http://localhost:3000 for the frontend."
echo "  5. Visit http://localhost:5000/api for the backend API."
echo ""
