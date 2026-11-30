#!/bin/bash
# Fetch Playwright browser artifacts with resume + stall detection.
set -u
BASE="https://cdn.npmmirror.com/binaries/playwright"
DEST="/tmp/opencode/pw-mirror"
LOG="/home/gez-za/WebstormProjects/e-commerce/.logs/fetch-playwright.log"

fetch() {
  url="$1"
  out="$DEST/$2"
  mkdir -p "$(dirname "$out")"
  for i in $(seq 1 400); do
    exp=$(curl -sI --max-time 30 "$url" | awk 'tolower($1)=="content-length:"{print $2}' | tr -d '\r' | tail -1)
    cur=$(stat -c%s "$out" 2>/dev/null || echo 0)
    if [ -n "${exp:-}" ] && [ "$cur" = "$exp" ]; then
      echo "DONE $2 size=$cur" >> "$LOG"
      return 0
    fi
    echo "try $i $2 cur=$cur exp=${exp:-?}" >> "$LOG"
    curl -L -C - --speed-limit 1024 --speed-time 30 --max-time 900 \
      -o "$out" "$url" >> "$LOG" 2>&1 || true
    sleep 1
  done
  echo "FAIL $2" >> "$LOG"
  return 1
}

echo "=== start $(date -Is) ===" >> "$LOG"
fetch "$BASE/builds/cft/159.0.8154.6/linux64/chrome-linux64.zip" \
      "builds/cft/159.0.8154.6/linux64/chrome-linux64.zip" && \
fetch "$BASE/builds/cft/159.0.8154.6/linux64/chrome-headless-shell-linux64.zip" \
      "builds/cft/159.0.8154.6/linux64/chrome-headless-shell-linux64.zip" && \
fetch "$BASE/builds/ffmpeg/1013/ffmpeg-linux.zip" \
      "builds/ffmpeg/1013/ffmpeg-linux.zip" && \
echo "FETCH_ALL_OK $(date -Is)" >> "$LOG"
