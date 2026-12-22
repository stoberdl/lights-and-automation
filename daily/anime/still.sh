#!/bin/bash
# still.sh <scene> <day|dusk|night> <out.png> [--at seconds]: one frame of an anime scene, to look at.
cd "$(dirname "$(readlink -f "$0")")" && exec "$HOME/.venvs/lights/bin/python" render.py "$@"
