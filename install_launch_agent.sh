#!/bin/zsh
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PLIST_TEMPLATE="$SCRIPT_DIR/com.dynamicwallpaper.local.plist"
TARGET_DIR="$HOME/Library/LaunchAgents"
TARGET_PLIST="$TARGET_DIR/com.dynamicwallpaper.local.plist"
LOG_DIR="$HOME/Library/Logs/dynamic-wallpaper"

mkdir -p "$TARGET_DIR" "$LOG_DIR"

python3 - <<PY
from pathlib import Path
template = Path(r"$PLIST_TEMPLATE").read_text(encoding="utf-8")
template = template.replace("__PROJECT_DIR__", r"$SCRIPT_DIR")
template = template.replace("__NODE_PATH__", r"$(command -v node)")
template = template.replace("__LOG_DIR__", r"$LOG_DIR")
Path(r"$TARGET_PLIST").write_text(template, encoding="utf-8")
PY

launchctl unload "$TARGET_PLIST" >/dev/null 2>&1 || true
launchctl load "$TARGET_PLIST"
launchctl kickstart -k "gui/$(id -u)/com.dynamicwallpaper.local"

echo "Installed LaunchAgent:"
echo "  $TARGET_PLIST"
echo "Wallpaper URL:"
echo "  http://127.0.0.1:3000/"
