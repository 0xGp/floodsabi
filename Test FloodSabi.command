#!/bin/bash
# Double-click on a Mac to run FloodSabi and test it with real data.
cd "$(dirname "$0")" || exit 1
[ -s "$HOME/.nvm/nvm.sh" ] && . "$HOME/.nvm/nvm.sh" >/dev/null 2>&1
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin:$HOME/.homebrew/bin" NEXT_TELEMETRY_DISABLED=1
stop() { echo "STOPPED: $1" | tee test-results.txt; read -r -p "Press Return to close."; exit 1; }
node -e 'process.exit(+process.versions.node.split(".")[0] >= 20 ? 0 : 1)' 2>/dev/null || stop "This needs Node.js 20 or newer from https://nodejs.org"
echo "Getting the app ready. The first time takes a minute or two."
npm install --no-fund --no-audit || stop "npm install failed."
npm run build || stop "The build failed."
PORT=3000
while (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null || (exec 3<>"/dev/tcp/::1/$PORT") 2>/dev/null; do PORT=$((PORT + 1)); done
ADMIN_KEY="$(node -p 'crypto.randomBytes(16).toString("hex")')"
export ADMIN_KEY
node node_modules/next/dist/bin/next start -p "$PORT" &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT
for _ in $(seq 1 30); do (exec 3<>"/dev/tcp/127.0.0.1/$PORT") 2>/dev/null && break; sleep 1; done
echo
node scripts/live-check.mjs "http://localhost:$PORT"
echo
echo "FloodSabi is running at http://localhost:$PORT. Keep this window open while you use it."
open "http://localhost:$PORT"
wait $SERVER
