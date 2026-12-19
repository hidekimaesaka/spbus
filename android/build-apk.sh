#!/usr/bin/env bash
set -euo pipefail

android_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
signing_dir="${SPBUS_SIGNING_DIR:-$HOME/.local/share/spbus/signing}"
cache_dir="${XDG_CACHE_HOME:-$HOME/.cache}/spbus-gradle"
mkdir -p "$signing_dir" "$cache_dir" "$android_dir/output"
chmod 700 "$signing_dir"
umask 077
if [[ ! -f "$signing_dir/password" ]]; then
  openssl rand -hex 32 > "$signing_dir/password"
fi

docker build -f "$android_dir/Dockerfile.build" -t spbus:android-builder "$android_dir"
docker run --rm --user "$(id -u):$(id -g)" \
  -e HOME=/tmp -e GRADLE_USER_HOME=/gradle-cache \
  -v "$android_dir:/workspace" -v "$cache_dir:/gradle-cache" \
  -v "$signing_dir:/signing" -w /workspace spbus:android-builder \
  bash -euc '
    if [[ ! -f /signing/spbus.p12 ]]; then
      keytool -genkeypair -keystore /signing/spbus.p12 -storetype PKCS12 \
        -storepass:file /signing/password -keypass:file /signing/password \
        -alias spbus -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=spbus"
    fi
    gradle --no-daemon :app:assembleRelease :app:bundleRelease
    apk=app/build/outputs/apk/release/app-release-unsigned.apk
    zipalign -f -p 4 "$apk" /tmp/spbus-aligned.apk
    apksigner sign --ks /signing/spbus.p12 --ks-key-alias spbus \
      --ks-pass file:/signing/password \
      --out output/spbus.apk /tmp/spbus-aligned.apk
    apksigner verify --verbose --print-certs output/spbus.apk
    zipalign -c -p 4 output/spbus.apk
    aapt dump badging output/spbus.apk | head -8
    jarsigner -keystore /signing/spbus.p12 -storetype PKCS12 \
      -storepass:file /signing/password -keypass:file /signing/password \
      -signedjar output/spbus.aab app/build/outputs/bundle/release/app-release.aab spbus
    jarsigner -verify output/spbus.aab
  '
(cd "$android_dir/output" && sha256sum spbus.apk > spbus.apk.sha256 && sha256sum spbus.aab > spbus.aab.sha256)
