#!/bin/bash
# render.sh <page.html or URL> <out.png> [width] [height]
# Headless Chromium screenshot at device scale 1. Overwrites <out.png> in place
# (no deletes) and keeps one throwaway browser profile under the cache folder.
src="$1"; out="$2"; w="${3:-2560}"; h="${4:-720}"
here="$(dirname "$(readlink -f "$0")")"
chrome="$(ls "$HOME"/.cache/ms-playwright/chromium_headless_shell-*/*/chrome-headless-shell 2>/dev/null | head -1)"
case "$src" in
  http*) url="$src" ;;
  *) qs=""; case "$src" in *\?*) qs="?${src#*\?}"; src="${src%%\?*}";; esac
     url="file://$(readlink -f "$src")$qs" ;;
esac
case "$out" in /*) path="$out";; *) path="$here/$out";; esac
before=0; [ -e "$path" ] && before=$(stat -c %Y "$path")
# draws on the GPU (Intel HD 630 through EGL) since 2026-12-25; before that it was --disable-gpu
"$chrome" --use-gl=angle --use-angle=gl-egl --ignore-gpu-blocklist --enable-gpu-rasterization --no-first-run --hide-scrollbars --allow-file-access-from-files \
  --user-data-dir="$HOME/.cache/daily-render-profile" --window-size="$w,$h" \
  --force-device-scale-factor=1 --virtual-time-budget=12000 --screenshot="$path" "$url" >/dev/null 2>&1
sleep 1
if [ -e "$path" ] && [ "$(stat -c %Y "$path")" -ge "$before" ]; then echo "$out ok $(stat -c %s "$path")"; else echo "$out NOT WRITTEN"; fi
