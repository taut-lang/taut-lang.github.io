#!/bin/sh
set -eu
cd "$(dirname "$0")"
site=$(node build.mjs --preview)
node verify.mjs "$site"
port=${PORT:-4317}
echo "http://127.0.0.1:$port/"
exec python3 -m http.server "$port" --bind 127.0.0.1 --directory "$site"
