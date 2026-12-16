#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

export VITE_BASE_PATH="${VITE_BASE_PATH:-/constitution-site}"
export SITE_URL="${SITE_URL:-https://samindaonline.github.io/constitution-site}"

echo "Building with base ${VITE_BASE_PATH}"

if [[ ! -d node_modules ]]; then
  npm ci
fi

npm run build

if [[ -n "$(git status --porcelain)" ]]; then
  echo "Uncommitted changes are present. Commit them before pushing." >&2
  exit 1
fi

git push -u origin HEAD
echo "Pushed. GitHub Actions will publish dist to GitHub Pages."
