#!/usr/bin/env bash
# Build Lantern Lane and publish dist/ to the gh-pages branch.
set -euo pipefail
cd "$(dirname "$0")"

npm run build

if [[ "${1:-}" == "--dry-run" ]]; then
  echo ""
  echo "Build complete. dist/ is ready; no remote push was performed."
  exit 0
fi

npx --yes gh-pages -d dist

echo ""
echo "Published dist/ to the gh-pages branch of the configured GitHub remote."
echo "GitHub Pages usually refreshes within a few minutes."