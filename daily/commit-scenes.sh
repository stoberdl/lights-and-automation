#!/bin/bash
# Commit new scene files and the rotation, never daily text, then push the
# branch that is checked out. The repo is public, so everything about to leave
# this machine is scanned first, including older commits that never got pushed.
# (Until 2026-12-23 this pushed "main" from another branch and logged "pushed"
# for seven weeks while nothing arrived. Success is now checked on the remote.)
cd "$(dirname "$(readlink -f "$0")")/.." || exit 1
say(){ echo "commit-scenes: $*"; }
words="$HOME/.config/lightd/privacy-scan.txt"
[ -s "$words" ] || { say "FAILED, no privacy word list at $words; nothing committed or pushed"; exit 1; }
scan(){ # reads a diff; prints offending added lines
  local d; d=$(grep -aE '^\+' | cut -c1-4000)
  grep -nEi '192\.168\.[0-9]+\.[0-9]+|10\.66\.[0-9]+\.[0-9]+|158\.101\.96\.17|(token|password|secret|api[_-]?key)["'"'"' ]*[:=] *["'"'"'][^"'"'"']{8,}' <<<"$d" | head -5
  grep -niFf "$words" <<<"$d" | head -5; }
branch=$(git symbolic-ref --short HEAD) || { say "FAILED, no branch checked out"; exit 1; }
# The day's picture for GALLERY.md, so the repo shows what the dashboard wore today.
python3 -I daily/gallery.py
for p in GALLERY.md daily/gallery daily/scenes/*.html daily/scenes/*.js daily/cycle.json daily/commit-scenes.sh daily/anime daily/hifi daily/scenes/stills daily/scenes/anime/.gitignore; do [ -e "$p" ] && git add -- "$p"; done
git reset -q -- daily/days.json TODO.md 2>/dev/null
if ! git diff --cached --quiet; then
  hits=$(git diff --cached -U0 | scan)
  if [ -n "$hits" ]; then say "FAILED, privacy scan hit, nothing committed:"; cut -c1-120 <<<"$hits"; git reset -q; exit 1; fi
  git commit -q -m "${1:-Daily background for $(date +%F): $(sed -n "s/^## $(date +%F): //p" GALLERY.md | head -1)}" || { say "FAILED to commit"; exit 1; }
fi
# While this file exists, commit here but send nothing to GitHub.
[ -e daily/PUSH_HOLD ] && { say "committed locally, push is on hold (daily/PUSH_HOLD)"; exit 0; }
git fetch -q origin 2>/dev/null
base=$(git rev-parse -q --verify "origin/$branch" || git rev-parse origin/main)
[ "$(git rev-parse HEAD)" = "$base" ] && { say "nothing new"; exit 0; }
hits=$(git log -p -U0 "$base..HEAD" | scan)
[ -n "$hits" ] && { say "FAILED, privacy scan hit in unpushed commits, not pushed:"; cut -c1-120 <<<"$hits"; exit 1; }
# A second, stricter check of every file and every old version, kept outside the repo. No check, no push.
audit="$HOME/.local/share/public-split/audit.py"
if ! out=$(python3 "$audit" "$PWD" --no-bot 2>&1); then
  say "FAILED, the full audit blocked the push: $(tail -1 <<<"$out")"
  echo "🔴 Today's lights commit was not uploaded: the privacy check stopped it. Nothing went public." | timeout 40 ssh -o BatchMode=yes -o ConnectTimeout=8 ubuntu-vm .local/bin/owner-dm
  exit 1
fi
git push -q origin "HEAD:refs/heads/$branch" || { say "FAILED to push $branch"; exit 1; }
[ "$(git ls-remote origin "refs/heads/$branch" | cut -f1)" = "$(git rev-parse HEAD)" ] && say "pushed $branch $(git rev-parse --short HEAD), confirmed on GitHub" || { say "FAILED, GitHub does not have $(git rev-parse --short HEAD)"; exit 1; }
