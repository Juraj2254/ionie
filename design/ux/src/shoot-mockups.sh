#!/bin/sh
# Screenshots every mockups/src/*.html at 402x874 @3x (1206x2622) into raw/, then frames
# each in the iPhone 18 Pro bezel (frames-cli) into mockups/*.png.
# Needs a Chrome headless shell (CHROME=...) and frames-cli with Pillow (FRAMES_PY=...).
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-$(ls "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell | tail -1)}"
mkdir -p raw
for f in mockups/src/*.html; do
  n=$(basename "$f" .html)
  "$CHROME" --no-sandbox --hide-scrollbars --window-size=402,874 --force-device-scale-factor=3 \
    --virtual-time-budget=4000 --screenshot="raw/$n.png" "file://$PWD/$f" >/dev/null 2>&1
done
echo "$(ls raw/*.png | wc -l) screenshots in raw/"
uv run -q --with pillow python -I src/round-corners.py raw/*.png
# Frame: frames-cli needs Pillow; `uv run --with pillow` supplies it without a global install.
OUT="$(mktemp -d)"
uv run -q --with pillow python "$(command -v frames)" frame raw/*.png -o "$OUT" >/dev/null
for f in "$OUT"/*_framed.png; do cp "$f" "mockups/$(basename "$f" _framed.png).png"; done
echo "$(ls mockups/*.png | wc -l) framed mockups in mockups/"
