#!/bin/bash
# draft.sh <scene> <day|dusk|night>[-snow] [spp 48] [scale 100]: render, unpack, one frame to ~/paint/bl/out/<scene>-<look>.png
# Only one runs at a time, it waits for free memory, and Blender lives in its own box with a hard limit: if it ever
# grows too large only Blender is stopped (on 2026-12-23 two at once took the whole session down).
cd "$(dirname "$(readlink -f "$0")")" || exit 1; B=~/.local/opt/blender-5.3.1-linux-x64; O=~/paint/bl/out; mkdir -p $O; NEED=${NEED_MB:-5500}; MAX=${MAX_MB:-4500}
exec 9> $O/.render.lock; flock 9
for i in $(seq 60); do F=$(awk '/MemAvailable/{print int($2/1024)}' /proc/meminfo); [ $F -ge $NEED ] && break; [ $i = 60 ] && { echo "FAILED: only $F MB free, not rendering"; exit 1; }; sleep 10; done
box() { systemd-run --user --scope --quiet --collect -p MemoryMax=${MAX}M -p MemorySwapMax=0 -- nice "$@" 9>&-; }
rm -f $O/$1-$2-*.exr
box $B/blender -b -P shoot.py -- $1 $2 $O --spp ${3:-48} --scale ${4:-100} > $O/render.log 2>&1; code=$?
grep -E "built|rendered|memory|Error|error:|line [0-9]" $O/render.log | grep -v WARN
[ $code = 0 ] || { echo "FAILED: Blender stopped ($code), limit ${MAX} MB"; exit 1; }
box $(ls $B/5.3/python/bin/python3* | head -1) unpack.py $(ls $O/$1-$2-{main,back,refl}{,.0}.exr 2>/dev/null | sed -E 's/(\.0)?\.exr$//') > /dev/null || { echo "FAILED: unpack"; exit 1; }
rm -f $O/$1-$2-*.exr; printf %s ${4:-100} > $O/$1-$2.scale
box ~/.venvs/paint/bin/python live.py $1 ${2%-snow} $O/$1-$2.png $([[ $2 == *-snow ]] && echo --wx snow || echo --wx dry) 2>&1 | grep -E "^ok|FAILED|Error"
