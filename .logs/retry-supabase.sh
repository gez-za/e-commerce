#!/bin/bash
# Retry supabase start until all images are pulled and containers are up.
cd /home/gez-za/WebstormProjects/e-commerce || exit 1
for i in $(seq 1 60); do
  echo "=== attempt $i $(date -Is) ===" >> .logs/supabase-start.log
  if supabase start >> .logs/supabase-start.log 2>&1; then
    echo "SUPABASE_OK $(date -Is)" >> .logs/supabase-start.log
    exit 0
  fi
  sleep 5
done
echo "SUPABASE_GIVEUP $(date -Is)" >> .logs/supabase-start.log
exit 1
