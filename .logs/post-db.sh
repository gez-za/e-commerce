#!/bin/bash
# Watches for supabase becoming healthy, then runs the full post-DB bootstrap:
# status -> .env.local -> db:reset -> db:types -> db:seed -> tsc -> eslint -> build
cd /home/gez-za/WebstormProjects/e-commerce || exit 1
LOG=.logs/bootstrap.log
log() { echo "[$(date -Is)] $*" >> "$LOG"; }

log "watcher start (pid $$)"

# --- wait for supabase, reviving exhausted retry loops ---
while ! grep -q "SUPABASE_OK" .logs/supabase-start.log 2>/dev/null; do
  if grep -q "SUPABASE_GIVEUP" .logs/supabase-start.log 2>/dev/null; then
    sed -i '/SUPABASE_GIVEUP/d' .logs/supabase-start.log
    log "retry-supabase gave up -> relaunching"
    setsid nohup .logs/retry-supabase.sh >> .logs/supabase-start.log 2>&1 < /dev/null &
  fi
  if grep -q "^FAIL" .logs/docker-pull.log 2>/dev/null && ! pgrep -f "pull-images[.]sh" >/dev/null; then
    log "pull-images exhausted -> relaunching"
    setsid nohup .logs/pull-images.sh >> .logs/docker-pull.log 2>&1 < /dev/null &
  fi
  sleep 30
done
log "supabase is up"

# --- status -> .env.local ---
if ! supabase status -o env > .logs/status-env.txt 2>> "$LOG"; then
  log "ST_STATUS_FAIL"
  exit 1
fi
anon=$(sed -n 's/^ANON_KEY="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' .logs/status-env.txt | head -1)
srv=$(sed -n 's/^SERVICE_ROLE_KEY="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' .logs/status-env.txt | head -1)
api=$(sed -n 's/^API_URL="\{0,1\}\([^"]*\)"\{0,1\}$/\1/p' .logs/status-env.txt | head -1)
[ -z "$api" ] && api="http://127.0.0.1:54321"
case "$anon" in eyJ*) ;; *) log "ST_ENV_FAIL (anon key missing/unexpected)"; exit 1 ;; esac
case "$srv" in eyJ*) ;; *) log "ST_ENV_FAIL (service key missing/unexpected)"; exit 1 ;; esac
{
  echo "NEXT_PUBLIC_SUPABASE_URL=$api"
  echo "NEXT_PUBLIC_SUPABASE_ANON_KEY=$anon"
  echo "SUPABASE_SERVICE_ROLE_KEY=$srv"
  echo "NEXT_PUBLIC_SITE_URL=http://localhost:3000"
} > .env.local
log ".env.local written (url=$api)"

# --- migrations ---
if ! npm run db:reset >> "$LOG" 2>&1; then
  log "ST_RESET_FAIL"
  exit 1
fi
log "db:reset ok"

# --- generated types (backup + validate so a failure cannot leave an empty file) ---
cp src/types/supabase.ts .logs/supabase-types.backup.ts
if ! npm run db:types >> "$LOG" 2>&1 || ! grep -q "Database" src/types/supabase.ts; then
  cp .logs/supabase-types.backup.ts src/types/supabase.ts
  log "ST_TYPES_FAIL (restored placeholder)"
  exit 1
fi
log "db:types ok ($(wc -l < src/types/supabase.ts) lines)"

# --- seed ---
if ! npm run db:seed >> "$LOG" 2>&1; then
  log "ST_SEED_FAIL"
  exit 1
fi
log "db:seed ok"

# --- typecheck (now against real generated types) ---
if ! npx tsc --noEmit >> "$LOG" 2>&1; then
  log "ST_TSC_FAIL (needs manual fixes, see tail below)"
  tail -40 "$LOG" > .logs/tsc-fail-tail.log
  exit 1
fi
log "tsc ok"

# --- lint ---
if ! npx eslint >> "$LOG" 2>&1; then
  log "ST_LINT_FAIL"
  exit 1
fi
log "eslint ok"

# --- build ---
if ! npm run build >> "$LOG" 2>&1; then
  log "ST_BUILD_FAIL"
  exit 1
fi

log "BSTRAP_OK"
