#!/usr/bin/env bash
# Runs after `npx cap add android`, because the android/ project is regenerated on every build.
set -euo pipefail
npx capacitor-assets generate --android --assetPath assets --iconBackgroundColor '#d97706' --splashBackgroundColor '#0c0a09'
