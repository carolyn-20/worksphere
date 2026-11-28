#!/bin/sh
set -e
cd /app/api
node src/migrate.js
API_PORT=4001 npm start &
API_PID=$!
cd /app/frontend
PORT=${PORT:-10000} npm start -- -p "$PORT" &
WEB_PID=$!
trap 'kill "$API_PID" "$WEB_PID" 2>/dev/null || true' INT TERM
wait "$WEB_PID"
