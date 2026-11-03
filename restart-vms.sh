#!/bin/bash
# Restart the two VMs cleanly: a soft shutdown first, a hard stop if it hangs.
# Home Assistant first: the lights need it, and it is the slower to boot.
# --dry-run prints the steps only.
VMS=(homeassistant botvm)
say(){ echo "[$(date +%T)] $*"; }
do_it(){ if [ "$DRY" = 1 ]; then say "DRY RUN: $*"; else say "$*"; "$@"; fi; }
[ "$1" = "--dry-run" ] && DRY=1
V="virsh -c qemu:///system"
for vm in "${VMS[@]}"; do
  [ "$($V domstate "$vm" 2>/dev/null)" = "running" ] || { say "$vm is not running"; continue; }
  do_it $V shutdown "$vm"
  [ "$DRY" = 1 ] && continue
  for _ in $(seq 1 24); do [ "$($V domstate "$vm")" = "running" ] || break; sleep 5; done
  [ "$($V domstate "$vm")" = "running" ] && do_it $V destroy "$vm"
done
for vm in "${VMS[@]}"; do do_it $V start "$vm"; [ "$DRY" = 1 ] || sleep 30; done
