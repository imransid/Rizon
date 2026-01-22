#!/bin/bash

echo "🚀 Starting Rizon Test Backend..."
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "📦 Installing dependencies..."
  npm install
  echo ""
fi

echo "✅ Starting server on http://localhost:3000"
echo "📋 See backend/README.md for API documentation"
echo ""

npm start
