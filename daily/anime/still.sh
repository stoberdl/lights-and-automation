#!/bin/bash
# still.sh <scene> <day|dusk|night> <out.png> [--at seconds]: one frame of an anime scene, to look at. The first
# one after a change takes about half a minute, because the light is worked out again.
cd "$(dirname "$(readlink -f "$0")")" || exit 1; py="$HOME/.venvs/lights/bin/python"; l="out/$1-$2.light"
if [ ! -f "$l" ] || [ "scenes/$1.js" -nt "$l" ] || [ kit.js -nt "$l" ]; then "$py" light.py "$1" "$2" --spp 32 || exit 1; fi
exec "$py" render.py "$@"
