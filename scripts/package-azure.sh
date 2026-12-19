#!/usr/bin/env bash
set -euo pipefail
repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_dir"
npm run build
release_dir="$repo_dir/dist/releases"
mkdir -p "$release_dir"
release="$release_dir/spbus-$(git rev-parse --short HEAD).zip"
staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT
cp package.json package-lock.json "$staging/"
mkdir "$staging/dist"
cp -R data "$staging/data"
cp -R dist/client dist/server "$staging/dist/"
(
  cd "$staging"
  npm ci --omit=dev --ignore-scripts >&2
  zip -qr "$release" package.json package-lock.json dist data node_modules
)
sha256sum "$release" > "$release.sha256"
printf '%s\n' "$release"
