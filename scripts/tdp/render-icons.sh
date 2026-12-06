#!/usr/bin/env bash
# Regenerate all TDPVault brand SVGs and PNG/ICO assets (web logos, favicons, extension icons).
# Needs python3 and Google Chrome (headless); override with CHROME=/path/to/chrome.
set -euo pipefail
exec python3 -I "$(dirname "$0")/render_icons.py" "$@"
