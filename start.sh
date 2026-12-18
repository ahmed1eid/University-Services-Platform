#!/usr/bin/env sh
# Cross-platform launcher for macOS / Linux.
# Usage: ./start.sh   (or: sh start.sh)
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js 20+ is required. Install it from https://nodejs.org"
  exit 1
fi

exec node ./start.mjs "$@"
