#!/usr/bin/env bash
set -euo pipefail
repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_dir"
npm run build
release_dir="$repo_dir/dist/releases"
mkdir -p "$release_dir"
release="$release_dir/spbus-eta-$(git rev-parse --short HEAD).zip"
staging="$(mktemp -d)"
trap 'rm -rf "$staging"' EXIT
cp package.json package-lock.json host.json "$staging/"
mkdir -p "$staging/dist/server" "$staging/data"
cp -R dist/server/* "$staging/dist/server/"
cp data/sptrans-stops.json "$staging/data/"
(
  cd "$staging"
  npm ci --omit=dev --ignore-scripts >&2
  zip -qr "$release" package.json package-lock.json host.json dist data node_modules
)
sha256sum "$release" > "$release.sha256"
printf '%s\n' "$release"
