#!/usr/bin/env bash
# Gate: the generated CLI signs requests and streams SSE. Start fern/smoke/mock-server.mjs first.
set -euo pipefail
B="$(dirname "$0")/../../.fern-out/cli/target/debug/lorikeet"
export LORIKEET_CLIENT_ID=test-client LORIKEET_CLIENT_SECRET=test-secret
run() { "$B" --base-url http://localhost:4010 --format json "$@"; }
check() { if eval "$2"; then echo "PASS $1"; else echo "FAIL $1" >&2; exit 1; fi; }
check 'POST signed' 'run concierges create --name Support --description Billing | grep -q Support'
check 'PATCH signed' 'run concierges update --concierge-id cng_1 --name S2 | grep -q S2'
check 'GET signed' 'run concierges get --concierge-id cng_1 | grep -q cng_1'
check 'DELETE signed' 'run concierges delete --concierge-id cng_1 >/dev/null'
check 'SSE streamEvents' '[ "$("$B" --base-url http://localhost:4010 --format jsonl conversations stream-events --conversation-id c1 | wc -l)" = 2 ]'
check 'GET positional ID' 'run concierges get cng_1 | grep -q cng_1'
check 'action positional ID' 'run concierges discard-draft cng_1 >/dev/null'
# Keyring login: no env vars, client ID and secret from `lorikeet auth login`.
keyring() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config"
    echo test-client | "$B" auth login --with-token >/dev/null 2>&1
    echo test-secret | "$B" auth login --with-token --scheme lorikeetSignatureAuthV1 >/dev/null 2>&1
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1 )
}
check 'keyring login signed' 'keyring'
# Browser login: OAuth code + PKCE on the loopback listener, then a bearer token
# (no signature) that refreshes once it expires.
browser_login() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config"
    export LORIKEET_BASE_URL=http://localhost:4010 BROWSER="$(cd "$(dirname "$0")" && pwd)/fake-browser.sh"
    timeout 30 "$B" auth login </dev/null >/dev/null 2>&1
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1
    sleep 2
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1 )
}
check 'browser login (OAuth PKCE) + refresh' 'browser_login'
