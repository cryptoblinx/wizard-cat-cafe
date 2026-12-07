#!/usr/bin/env bash
set -euo pipefail

# Wizard Cat Cafe — First-time setup
# Usage: ./setup.sh

echo "=== Wizard Cat Cafe Setup ==="

command -v node >/dev/null 2>&1 || { echo "Error: Node.js is required."; exit 1; }
command -v python >/dev/null 2>&1 || command -v python3 >/dev/null 2>&1 || { echo "Error: Python is required to serve the game."; exit 1; }

echo "Installing dependencies..."
npm install

echo ""
echo "=== Setup complete! ==="
echo ""
echo "Next steps:"
echo "  1. Optional: change the ending link in src/content/floors.js"
echo "  2. Run: npm start"
echo "  3. Open: http://127.0.0.1:8811"
echo "  4. Using Claude Code? CLAUDE.md has all the context."
