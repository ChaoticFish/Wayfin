#!/usr/bin/env sh
# Wayfin build: minifies the readable sources into the files Joomla loads.
# Needs Node. Run from this folder:  sh build.sh
# The readable wayfin.js / wayfin.css stay in the package for reference and editing.
set -e
cd "$(dirname "$0")"
npx --yes terser@5 media/js/wayfin.js --compress passes=2 --mangle --comments '/^!/' --output media/js/wayfin.min.js
npx --yes csso-cli@4 media/css/wayfin.css --output media/css/wayfin.min.css --comments first-exclamation --no-restructure
echo "Built:"
for f in media/js/wayfin.min.js media/css/wayfin.min.css; do
  printf '  %-26s %6s bytes, %5s gzipped\n' "$f" "$(wc -c < "$f")" "$(gzip -9c "$f" | wc -c)"
done
