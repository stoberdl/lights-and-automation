#!/bin/bash
# run-daily.sh - build Daily Window days with Claude, unattended.
#
#   ./run-daily.sh                                  next Monday-Sunday (the weekly run)
#   ./run-daily.sh --dates 2026-09-30,2026-10-01 --max-new-scenes 4
#   ./run-daily.sh --daily --max-new-scenes 1       today and tomorrow (the 4am task)
#
# Runs Claude Code headless in this folder with WEEKLY_PROMPT.md as the brief.
# The full event stream goes to logs/run-<stamp>.log; the result is days.json
# plus a review and PNGs in calendar/. After a run, new scenes are added to the
# rotation, then committed and pushed if the staged tree passes the privacy scan.
here="$(dirname "$(readlink -f "$0")")"; cd "$here" || exit 1
dates=""; max=2; daily=0
while [ $# -gt 0 ]; do case "$1" in
  --dates) dates="$2"; shift 2;; --max-new-scenes) max="$2"; shift 2;; --daily) daily=1; shift;;
  *) echo "unknown option $1"; exit 2;; esac; done
[ $daily = 1 ] && dates="$(date +%F),$(date -d tomorrow +%F)"
mkdir -p logs calendar
claude="$HOME/.local/bin/claude"; today="$(date '+%F (%A)')"
if [ -n "$dates" ]; then scope="Build exactly these dates: ${dates//,/, }."; else scope="Build the next Monday to Sunday week."; fi
[ $daily = 1 ] && scope="$scope A date that already has its own finished scene or art can be kept as is; refresh its title and weather facts only if they changed. A date with no scene, or one using a default background, must get its own picture now."
prompt="Read WEEKLY_PROMPT.md in this directory and carry it out in full. Today is $today. $scope You may write at most $max new illustrated scenes this run, each with a night version. Existing scenes in scenes/ and reference/ may be reused. Merge the result into days.json."
# Since 2026-12-23 the pictures are paintings (anime/paint/README.md). The run picks or adds the scene for the day
# after tomorrow, so it is painted well before it is needed; paint.sh finish does the rest afterwards.
ahead="$(date -d '+2 days' +%F)"
[ $daily = 1 ] && prompt="$prompt The background is now a painted scene: follow section 4d. Its date to fill is $ahead (and today or tomorrow if anime/plan.json lacks them). Write no new drawn SVG scene; section 4d replaces sections 4c and 8b today. Pick up open scene work from TODO.md (section 8c) only if it is quick."
# Background pause. While today <= the date in PAUSE_SCENES_UNTIL (YYYY-MM-DD), no
# new scenes or art are made: titles, details, chips and weather facts are still
# written, and each date reuses an existing scene. The user asked on 2026-11-05:
# "dsiable the generation of the backgorunds for the next couple days, you can
# generate the title text still". Delete the file (or let the date pass) to resume.
pause_until="$(tr -d '[:space:]' <"$here/PAUSE_SCENES_UNTIL" 2>/dev/null)"
paused=0; [ -n "$pause_until" ] && [[ ! "$(date +%F)" > "$pause_until" ]] && paused=1
if [ $paused = 1 ]; then
  max=0
  prompt="Read WEEKLY_PROMPT.md in this directory and carry it out, with one override: background generation is PAUSED until $pause_until. Today is $today. Build exactly these dates: ${dates//,/, }. For each date write or refresh only the text: kind, title, detail, chips, sources, confidence and weather facts. Do NOT write, edit or render any scene, art, night version or fx, do NOT run render.sh, and skip sections 8b and 8c. If a date already has a scene keep it unchanged; if it has none, set scene and night to an existing scene already in scenes/ (copy the entry shape from another date in days.json). Merge the result into days.json."
fi
done_ok(){ python3 -I - "$dates" "$paused" <<'PY'
import json,sys
try: d=json.load(open("days.json",encoding="utf-8"))
except Exception: sys.exit(1)
keys=[k for k in sys.argv[1].split(",") if k]
if sys.argv[2]=="1": ok=all((d.get(k) or {}).get("title") for k in keys)
else: ok=all((d.get(k) or {}).get("scene") or (d.get(k) or {}).get("art") for k in keys)
sys.exit(0 if ok else 1)
PY
}
# A run counts as done when it exits cleanly and every date it was given has a
# scene or art. Otherwise (usage limit, crash, network) wait an hour and go
# again, up to 6 tries; each retry resumes rather than restarts.
for try in 1 2 3 4 5 6; do
  stamp=$(date +%Y%m%d-%H%M%S); log="logs/run-$stamp.log"
  echo "[$stamp] start (try $try): $scope max new scenes $max" >>logs/runs.txt
  p="$prompt"; [ $try -gt 1 ] && p="$p An earlier attempt today stopped partway; check what already exists and finish the rest."
  tools="Read,Glob,Grep,Write,Edit,WebFetch,WebSearch,Bash(./render.sh:*),Bash(anime/paint/paint.sh:*),Bash(./anime/paint/paint.sh:*),Bash(curl:*),Bash(date:*),Bash(ls:*),Bash(mkdir:*),Bash(cp:*),Bash(mv:*)"
  [ $paused = 1 ] && tools="Read,Glob,Grep,Write,Edit,WebFetch,WebSearch,Bash(curl:*),Bash(date:*),Bash(ls:*)"
  "$claude" -p "$p" --output-format stream-json --verbose \
    --allowedTools "$tools" >"$log"
  code=$?
  echo "[$(date +%Y%m%d-%H%M%S)] end ($code): $log" >>logs/runs.txt
  [ $code = 0 ] && done_ok && break
  [ $try -lt 6 ] && sleep 3600
done
python3 -I "$here/rotate-scenes.py" >>logs/runs.txt 2>&1
# Connect finished loops to the days just written, then paint and animate the missing ones in their own unit: it can
# take an hour and needs more memory than this service is allowed.
python3 -I "$here/anime/build.py" --apply >>logs/runs.txt 2>&1
if [ $paused = 0 ]; then XDG_RUNTIME_DIR="/run/user/$(id -u)" systemd-run --user --quiet --collect --unit="anime-build-$(date +%s)" --nice=10 -p StandardOutput="append:$here/logs/anime.txt" -p StandardError="append:$here/logs/anime.txt" "$here/anime/paint/paint.sh" finish >>logs/runs.txt 2>&1; fi
"$here/commit-scenes.sh" >>logs/runs.txt 2>&1
