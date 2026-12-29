#!/usr/bin/env bash
# Dedicated, approved disposable VM only. NEVER expose its VNC/WebSocket ports.
# Run as an unprivileged user, one lab at a time. The operator validates resource ownership.
set -euo pipefail
if [[ $(id -u) == 0 ]]; then echo "Run as the non-root lab account." >&2; exit 1; fi
if [[ $# != 2 || ! "$1" =~ ^[A-Za-z0-9_-]{20,120}$ || ! "$2" =~ ^[0-9]{1,10}$ ]]; then
  echo "Usage: $0 <authorized spreadsheet id> <numeric sheet gid>" >&2
  exit 2
fi
for cmd in Xvfb x11vnc websockify openbox chromium flock setsid; do command -v "$cmd" >/dev/null || { echo "Missing: $cmd" >&2; exit 1; }; done
umask 077
exec 9>"$HOME/.academy-lab-slot.lock"
flock -n 9 || { echo "Remote pilot slot already allocated." >&2; exit 1; }
# Shell keeps lock for the session; no arbitrary URL accepted.
export DISPLAY=:99
profile=$(mktemp -d "${TMPDIR:-/tmp}/academy-lab.XXXXXXXX")
pids=()
cleanup() {
  trap - EXIT INT TERM
  # Kill each dedicated process group, including Chrome children.
  for ((i=${#pids[@]}-1;i>=0;i--)); do kill -TERM -- "-${pids[i]}" 2>/dev/null || true; done
  sleep 1
  for pid in "${pids[@]}"; do kill -KILL -- "-$pid" 2>/dev/null || true; done
  for pid in "${pids[@]}"; do wait "$pid" 2>/dev/null || true; done
  rm -rf -- "$profile"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
# setsid makes independent groups for controlled teardown. Disable shell job control.
setsid Xvfb "$DISPLAY" -screen 0 1440x900x24 -nolisten tcp >/dev/null 2>&1 & pids+=("$!")
sleep 2
kill -0 "${pids[0]}" || { echo 'Xvfb failed' >&2; exit 1; }
setsid openbox >/dev/null 2>&1 & pids+=("$!")
# Use the Chromium sandbox; if blocked, stop and investigate. No automation or sign-in bypass.
setsid chromium --user-data-dir="$profile" --no-first-run --disable-sync --disable-extensions --start-maximized   "https://docs.google.com/spreadsheets/d/$1/edit#gid=$2" >/dev/null 2>&1 & pids+=("$!")
sleep 3
kill -0 "${pids[2]}" || { echo 'Chromium failed; use approved environment or official launch.' >&2; exit 1; }
# RFB is scoped to loopback behind dedicated VM + SSH tunnel.
# No logs/screenshots/clipboard; use dedicated account, enforce approved browser/network policy.
setsid x11vnc -display "$DISPLAY" -localhost -rfbport 5900 -nopw -forever -noshared -nosel >/dev/null 2>&1 & pids+=("$!")
sleep 1
kill -0 "${pids[3]}" || { echo 'VNC failed' >&2; exit 1; }
setsid websockify 127.0.0.1:6080 127.0.0.1:5900 >/dev/null 2>&1 & pids+=("$!")
sleep 1
kill -0 "${pids[4]}" || { echo 'websockify failed' >&2; exit 1; }
echo "Private viewer ready on VM loopback:6080. Ctrl-C to terminate and remove profile."
# If any worker exits, teardown all. Operator must verify VM destruction before reuse.
wait -n "${pids[@]}" || true
