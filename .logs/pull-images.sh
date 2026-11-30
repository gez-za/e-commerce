#!/bin/bash
# Pull the remaining Supabase images: try registry alternatives until one works.
LOG=/home/gez-za/WebstormProjects/e-commerce/.logs/docker-pull.log

pull_any() {
  # "$@" = alternative image refs; stop as soon as one is available locally.
  local img
  for img in "$@"; do
    if docker image inspect "$img" >/dev/null 2>&1; then
      echo "HAVE $img" >> "$LOG"
      return 0
    fi
  done
  for i in $(seq 1 40); do
    for img in "$@"; do
      echo "try $i pull $img $(date -Is)" >> "$LOG"
      if docker pull "$img" >> "$LOG" 2>&1; then
        echo "OK $img" >> "$LOG"
        return 0
      fi
      if docker image inspect "$img" >/dev/null 2>&1; then
        echo "HAVE $img" >> "$LOG"
        return 0
      fi
    done
    sleep 3
  done
  echo "FAIL $*" >> "$LOG"
  return 1
}

echo "=== start $(date -Is) ===" >> "$LOG"
pull_any "public.ecr.aws/supabase/postgres:17.12.0.000" "ghcr.io/supabase/postgres:17.12.0.000" "supabase/postgres:17.12.0.000"
pull_any "public.ecr.aws/supabase/storage-api:v1.96.0" "ghcr.io/supabase/storage-api:v1.96.0" "supabase/storage-api:v1.96.0"
echo "=== done $(date -Is) ===" >> "$LOG"
