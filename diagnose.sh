#!/bin/bash

echo "🔍 Diagnosing connection issues..."
echo "================================"

# Check if server process is running
echo "1. Checking server process..."
if ps aux | grep -q "[n]ode server.js"; then
    echo "✅ Server process is running"
else
    echo "❌ Server process not found"
fi

# Check if port is listening
echo -e "\n2. Checking port 3000..."
if netstat -an | grep -q "LISTEN.*3000"; then
    echo "✅ Port 3000 is listening"
else
    echo "❌ Port 3000 is not listening"
fi

# Test localhost connection
echo -e "\n3. Testing localhost connection..."
if curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
    echo "✅ localhost:3000 is responding"
else
    echo "❌ localhost:3000 is not responding"
fi

# Test 127.0.0.1 connection
echo -e "\n4. Testing 127.0.0.1 connection..."
if curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3000 | grep -q "200"; then
    echo "✅ 127.0.0.1:3000 is responding"
else
    echo "❌ 127.0.0.1:3000 is not responding"
fi

# Check /etc/hosts
echo -e "\n5. Checking /etc/hosts file..."
if grep -q "127.0.0.1.*localhost" /etc/hosts; then
    echo "✅ localhost is mapped correctly in /etc/hosts"
else
    echo "❌ localhost mapping issue in /etc/hosts"
fi

# Check firewall
echo -e "\n6. Checking firewall..."
if sudo /usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate | grep -q "disabled"; then
    echo "✅ Firewall is disabled"
else
    echo "⚠️  Firewall is enabled - may need to allow Node.js"
fi

echo -e "\n================================"
echo "Diagnostic complete!"
echo ""
echo "If everything shows ✅ but you still can't connect:"
echo "1. Try a different browser"
echo "2. Clear browser cache and cookies"
echo "3. Disable browser extensions"
echo "4. Check for VPN or proxy settings"