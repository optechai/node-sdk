#!/usr/bin/env bash
# Gate: `lorikeet login` and `logout` against fern/smoke/login-mock.mjs, with a real
# Secret Service keyring. Run inside `dbus-run-session` with gnome-keyring installed.
set -euo pipefail
B="$(cd "$(dirname "$0")/../.." && pwd)/.fern-out/cli/target/debug/lorikeet"
T="$(mktemp -d)"
# A fresh HOME gives a fresh keyring, unlocked with the password below.
export HOME="$T" XDG_DATA_HOME="$T/.local/share" XDG_CONFIG_HOME="$T/.config"
export LORIKEET_BASE_URL=http://localhost:4011
unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
echo -n smoke | gnome-keyring-daemon --unlock --components=secrets >/dev/null
check() { if eval "$2"; then echo "PASS $1"; else echo "FAIL $1" >&2; exit 1; fi; }
# A stand-in for the user's browser: approve, then follow the redirect to the CLI's listener.
printf '#!/bin/sh\n(sleep 1; curl -s -L -o "%s/callback.html" "$1") &\n' "$T" > "$T/browser"
chmod +x "$T/browser"
approve() { # $1 = output file, $2 = extra query
  for _ in $(seq 20); do grep -q 'request=' "$1" 2>/dev/null && break; sleep 0.5; done
  curl -s "$(grep -o 'http://localhost:4011/approve?request=[0-9a-f-]*' "$1" | head -1)$2" >/dev/null
}
out="$(FERN_CLI_CREDENTIAL_STORE=file "$B" login 2>&1 || true)"
check 'no OS keyring: login refuses' 'grep -q "No OS keyring" <<<"$out"'
check 'loopback login stores a Standard key' 'BROWSER="$T/browser" timeout 30 "$B" login 2>&1 | grep -q "Signed in. Stored a Standard key in the secret-service"'
check 'browser sees the done page' 'grep -q "sign-in complete" "$T/callback.html"'
check 'stored key is used' '"$B" auth status 2>/dev/null | grep -q "\"logged_in\": true"'
check 'logout revokes with a signed request' '"$B" logout 2>&1 | grep -q "The key is revoked"'
check 'logout twice is a no-op' '"$B" logout 2>&1 | grep -q "No stored key"'
( timeout 30 "$B" login --no-browser --full-access > "$T/code.out" 2>&1 || true ) &
approve "$T/code.out" ''; wait
check 'code login stores a Full access key' 'grep -q "Then type this code: ABCD-EFGH" "$T/code.out" && grep -q "Stored a Full access key" "$T/code.out"'
( timeout 30 "$B" login --no-browser > "$T/deny.out" 2>&1 || true ) &
approve "$T/deny.out" '&deny=1'; wait
check 'denied login fails' 'grep -q "The sign-in was denied." "$T/deny.out"'
