#!/bin/bash
# Kills docker pull clients whose rchar stops growing (stalled sockets),
# so the retry loops immediately start fresh connections that can catch
# throughput windows. Partial layer downloads resume on the next attempt.
LOG=/home/gez-za/WebstormProjects/e-commerce/.logs/watchdog.log
echo "=== watchdog start $(date -Is) ===" >> "$LOG"
declare -A PREV SEEN
while true; do
  now=$(date +%s)
  for pid in $(pgrep -x docker 2>/dev/null); do
    cmd=$(tr '\0' ' ' < /proc/$pid/cmdline 2>/dev/null)
    case "$cmd" in
      *"docker pull"*) ;;
      *) continue ;;
    esac
    rc=$(awk '/^rchar/{print $2}' /proc/$pid/io 2>/dev/null)
    [ -z "$rc" ] && continue
    if [ -z "${SEEN[$pid]:-}" ]; then
      SEEN[$pid]=$now
      PREV[$pid]=$rc
      continue
    fi
    delta=$((rc - PREV[$pid]))
    age=$((now - SEEN[$pid]))
    if [ "$delta" -lt 204800 ] && [ "$age" -gt 90 ]; then
      echo "kill pid=$pid stalled delta=${delta}B age=${age}s $(date -Is)" >> "$LOG"
      kill "$pid" 2>/dev/null
      unset "PREV[$pid]"
      unset "SEEN[$pid]"
    else
      PREV[$pid]=$rc
    fi
  done
  for pid in "${!SEEN[@]}"; do
    [ -d "/proc/$pid" ] || { unset "PREV[$pid]"; unset "SEEN[$pid]"; }
  done
  sleep 45
done
