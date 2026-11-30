#!/bin/bash
# Serve pre-fetched Playwright artifacts locally and run playwright install
# against the local mirror so a flaky network cannot stall it.
cd /home/gez-za/WebstormProjects/e-commerce || exit 1

# local mirror server (idempotent)
if ! curl -s --max-time 2 -o /dev/null http://127.0.0.1:8899/builds/ffmpeg/1013/ffmpeg-linux.zip; then
  setsid nohup python3 -m http.server 8899 --bind 127.0.0.1 \
    --directory /tmp/opencode/pw-mirror > .logs/pw-mirror-server.log 2>&1 < /dev/null &
  disown
  sleep 1
fi

export PLAYWRIGHT_DOWNLOAD_CONNECTION_TIMEOUT=120000
export PLAYWRIGHT_DOWNLOAD_HOST="http://127.0.0.1:8899"
for i in $(seq 1 30); do
  echo "=== attempt $i $(date -Is) host=$PLAYWRIGHT_DOWNLOAD_HOST ===" >> .logs/playwright-install.log
  if timeout 300 npx playwright install chromium >> .logs/playwright-install.log 2>&1; then
    echo "PLAYWRIGHT_OK $(date -Is)" >> .logs/playwright-install.log
    exit 0
  fi
  sleep 3
done
echo "PLAYWRIGHT_GIVEUP $(date -Is)" >> .logs/playwright-install.log
exit 1
