#!/bin/bash
# The painter, for the 4 AM job (it cannot run Python itself).
#   paint.sh start            start painting whatever scenes.json asks for and is missing; returns at once
#   paint.sh wait <scene> <look>   wait up to 9 minutes for one picture; says "ready" or "not yet"
#   paint.sh sketches <scene> <out.png>       the four sketches; choose one with "ok": 1-4 in scenes.json, or change the prompt and delete them
#   paint.sh check <scene> <look> <out.png>   strips at full size: look here before calling a picture good
#   paint.sh view <scene> <look> <out.png>   the picture at 1280x360, with a grid every 200 px of the full size
#   paint.sh finish           paint the rest, then build every loop (used after the run)
here="$(dirname "$(readlink -f "$0")")"; py="$HOME/.venvs/paint/bin/python"; out="$HOME/paint/out"
export XDG_RUNTIME_DIR="/run/user/$(id -u)"
server(){ systemctl --user is-active -q paint-server || { systemctl --user reset-failed paint-server 2>/dev/null
  systemd-run --user --quiet --collect --unit=paint-server -p MemoryMax=7G -p StandardOutput="append:$HOME/paint/server.log" -p StandardError="append:$HOME/paint/server.log" \
    /bin/bash -c '. ~/paint/env.sh; exec ~/paint/bin/sd-server -m ~/paint/models/dreamshaper-xl-q8.gguf --vae ~/paint/models/sdxl-vae.safetensors --vae-tiling --diffusion-fa --listen-port 8368 --max-vram 3.6 -v'
  for i in $(seq 60); do curl -s -o /dev/null http://127.0.0.1:8368/ && break; sleep 3; done; }; }
start(){ systemctl --user is-active -q paint-queue && return; server
  systemd-run --user --quiet --collect --unit=paint-queue --nice=10 -p StandardOutput="append:$HOME/paint/queue.log" -p StandardError="append:$HOME/paint/queue.log" "$py" -u "$here/paint.py"; }
case "$1" in
  start) start; echo started;;
  wait) for i in $(seq 54); do [ -f "$out/$2-$3.png" ] && { echo ready; exit; }; systemctl --user is-active -q paint-queue || { echo "the painter has stopped; see ~/paint/queue.log"; exit 1; }; sleep 10; done; echo "not yet";;
  sketches) "$py" "$here/check.py" sketches "$2" "$3";;
  check) "$py" "$here/check.py" full "$2" "$3" "$4";;
  view) "$py" "$here/view.py" "$out/$2-$3.png" "$4";;
  finish) start; while systemctl --user is-active -q paint-queue; do "$here/../build.py"; [ -e "$HOME/paint/keep-open" ] && break; sleep 60; done; "$here/../build.py"
    [ -e "$HOME/paint/keep-open" ] || systemctl --user stop paint-server;;
  *) sed -n 2,9p "$0"; exit 2;;
esac
