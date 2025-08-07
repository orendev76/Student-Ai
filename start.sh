#!/bin/bash

echo "🚀 Starting Student Schedule App..."

# Kill any existing Node processes on port 3000
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# Start the server
cd "$(dirname "$0")"
node server.js &
SERVER_PID=$!

echo "✅ Server started with PID: $SERVER_PID"
echo "🌐 Opening http://localhost:3000 in your browser..."

# Wait a moment for server to start
sleep 2

# Open in browser
open http://localhost:3000

echo ""
echo "📝 Server is running in the background"
echo "📂 Logs are in: server.log"
echo ""
echo "To stop the server, run:"
echo "  kill $SERVER_PID"
echo ""
echo "Or use:"
echo "  killall node"