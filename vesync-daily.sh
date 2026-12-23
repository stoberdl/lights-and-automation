#!/bin/bash
# The hourly task. Records calories and weigh-ins. If VeSync refuses the saved
# session, logs in again from the private env file (if present) and retries.
cd "$(dirname "$(readlink -f "$0")")" || exit 1
py="$HOME/.venvs/lights/bin/python"
log=vesync.log
"$py" vesync_daily.py >>"$log" 2>&1
if [ $? -ne 0 ]; then
  echo "[$(date -Is)] session refused, logging in again" >>"$log"
  cred="$HOME/.config/lightd/vesync.env"
  if [ -r "$cred" ]; then
    ( set -a; . "$cred"; set +a; exec "$py" vesync_probe.py ) >>"$log" 2>&1
    "$py" vesync_daily.py >>"$log" 2>&1
  else
    echo "[$(date -Is)] no saved VeSync login on this machine; cannot log in again" >>"$log"
  fi
fi
"$py" vesync_history.py >>"$log" 2>&1
