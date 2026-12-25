#!/usr/bin/env bash
# Build the site and push only the built pages to the public repository.
# Usage: scripts/publish-site.sh [path to a clone of the public repository]
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
site="${1:-$root/../plc-textbook-site}"
url="https://github.com/hoangnguyen123cp5-glitch/plc-textbook.git"

cd "$root"
if [ -n "$(git status --porcelain)" ]; then
  echo "Commit or stash your changes first." >&2
  exit 1
fi
rm -rf out
NODE_ENV=production NEXT_PUBLIC_BASE_PATH=/plc-textbook npm run build

[ -d "$site/.git" ] || git clone "$url" "$site"
cd "$site"
# Never write the pages over a clone of the source code.
if [ -e package.json ] || [ -e src ]; then
  echo "$site holds source code, not the built site. Nothing was changed." >&2
  exit 1
fi
git pull --ff-only
git rm -rqf --ignore-unmatch .
cp -R "$root/out/." .
touch .nojekyll
git add -A
if git diff --cached --quiet; then
  echo "The site is already up to date."
  exit 0
fi
git commit -qm "Publish site from $(git -C "$root" rev-parse --short HEAD)"
git push origin HEAD:main
