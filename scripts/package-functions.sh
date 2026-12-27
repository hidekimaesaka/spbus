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
python3 - "$staging/data" <<'PY'
import json
import pathlib
import shutil
import sys

name = json.loads(pathlib.Path('data/sptrans-stops.json').read_text())['metadata'].get('patternsFile')
if name:
    shutil.copy2(pathlib.Path('data') / name, pathlib.Path(sys.argv[1]) / name)
PY
(
  cd "$staging"
  npm ci --omit=dev --ignore-scripts >&2
  zip -qr "$release" package.json package-lock.json host.json dist data node_modules
)
sha256sum "$release" > "$release.sha256"
printf '%s\n' "$release"
