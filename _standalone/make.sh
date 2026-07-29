#!/usr/bin/env bash
# Builds both remaining APK flavors on a CI runner:
#   1) retail     — main Resonate app, branded version bump (1.0.1 / vc 2), arm64-only
#   2) standalone — self-contained Resonate Sample shell with its own package id
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

COMPILE_SDK="$(grep -oP 'compileSdkVersion\s*=\s*\K\d+' android/build.gradle 2>/dev/null | head -1 || true)"
export COMPILE_SDK="${COMPILE_SDK:-36}"
echo ">>> compileSdk ${COMPILE_SDK}"
(yes | sdkmanager "platforms;android-${COMPILE_SDK}" "build-tools;${COMPILE_SDK}.0.0") || true

echo "== build 1/2: retail flavor (version 1.0.1, versionCode 2) =="
cp app.json app.json.bak
node -e "const fs=require('fs');const j=JSON.parse(fs.readFileSync('app.json','utf8'));j.expo.version='1.0.1';j.expo.name='Resonate';j.expo.android.versionCode=2;fs.writeFileSync('app.json',JSON.stringify(j,null,2));"
npx expo prebuild --platform android --no-install --clean
( cd android && chmod +x gradlew && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --no-daemon --stacktrace )
mv app.json.bak app.json
mkdir -p artifacts
cp android/app/build/outputs/apk/release/*.apk artifacts/resonate-retail.apk

echo "== build 2/2: standalone sample shell =="
cd "$ROOT/_standalone"
npm install --no-audit --no-fund
npx expo prebuild --platform android --no-install --clean
( cd android && chmod +x gradlew && ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a --no-daemon --stacktrace )
cp android/app/build/outputs/apk/release/*.apk "$ROOT/artifacts/resonate-sample.apk"

ls -lh "$ROOT/artifacts/"
