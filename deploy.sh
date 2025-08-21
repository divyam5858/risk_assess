#!/bin/bash

# Alzheimer's Disease Prediction System - Deployment Script

echo "🧠 Alzheimer's Disease Prediction System - Deployment"
echo "=================================================="

# Create virtual environment
echo "📦 Creating virtual environment..."
python -m venv alzheimer_env

# Activate virtual environment
echo "🔧 Activating virtual environment..."
if [[ "$OSTYPE" == "msys" ]]; then
    # Windows
    source alzheimer_env/Scripts/activate
else
    # Unix/Linux/MacOS
    source alzheimer_env/bin/activate
fi

# Upgrade pip
echo "⬆️ Upgrading pip..."
pip install --upgrade pip

# Install dependencies
echo "📚 Installing dependencies..."
pip install -r requirements.txt

# Start the API server in background
echo "🚀 Starting API server..."
python alzheimer_api.py &
API_PID=$!

echo "✅ Deployment completed!"
echo ""
echo "🌐 API Server: http://localhost:5000"
echo "📱 Frontend: Open alzheimer_frontend.html in your browser"
echo ""
echo "📋 Quick Start:"
echo "1. Open alzheimer_frontend.html in your web browser"
echo "2. Go to 'Train Model' tab and upload training data"
echo "3. Use 'Single Prediction' tab to make predictions"
echo ""
echo "⏹️ To stop the API server: kill $API_PID"
