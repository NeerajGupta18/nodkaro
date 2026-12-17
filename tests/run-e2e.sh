#!/usr/bin/env bash
# Builds are expected to exist. Needs DATABASE_URL (migrated), BETTER_AUTH_SECRET.
set -euo pipefail
export BETTER_AUTH_URL=http://localhost:3123
node node_modules/next/dist/bin/next start -p 3123 >/tmp/nodkaro-e2e.log 2>&1 &
server=$!
trap 'kill $server' EXIT
for _ in $(seq 30); do curl -sf "$BETTER_AUTH_URL" >/dev/null && break; sleep 1; done
BASE_URL=$BETTER_AUTH_URL python3 tests/e2e.py
