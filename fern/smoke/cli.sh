#!/usr/bin/env bash
# Gate: the generated CLI signs requests and streams SSE. Start fern/smoke/mock-server.mjs first.
# Run inside an unlocked Secret Service (see fern/smoke/with-keyring.sh): tokens go only to the OS keyring.
set -euo pipefail
B="$(cd "$(dirname "$0")/../.." && pwd)/.fern-out/cli/target/debug/lorikeet"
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
help_lists_whoami() {
  local out; out="$("$B" --help)"
  grep -E '^ +(whoami|account|auth) ' <<<"$out" >&2
  grep -q '^  whoami ' <<<"$out" && ! grep -q '^  account ' <<<"$out"
}
check 'whoami is in the help, its group is not' 'help_lists_whoami'
check 'whoami names the API key' 'run whoami | tee /dev/stderr | grep -q test-client'
check 'whoami as a flag value stays a value' 'run concierges create --name whoami --description Billing | grep -q whoami'
# A refused credential is an error, not an empty answer.
refused() {
  local out
  out="$(LORIKEET_CLIENT_SECRET=wrong "$B" --base-url http://localhost:4010 whoami 2>&1)" && return 1
  echo "$out" | tee /dev/stderr | grep -q 401
}
check 'whoami refused: says so and fails' 'refused'
# Keyring login: no env vars, client ID and secret from `lorikeet auth login`.
keyring() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config"
    echo test-client | "$B" auth login --with-token >/dev/null 2>&1
    echo test-secret | "$B" auth login --with-token --scheme lorikeetSignatureAuthV1 >/dev/null 2>&1
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1
    "$B" auth logout >/dev/null 2>&1
    "$B" auth logout --scheme lorikeetSignatureAuthV1 >/dev/null 2>&1 )
}
check 'keyring login signed' 'keyring'
# No OS keyring: login refuses before it opens a browser, and writes no file.
no_keyring() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config" DBUS_SESSION_BUS_ADDRESS=unix:path=/nonexistent
    export BROWSER=false
    out="$("$B" auth login </dev/null 2>&1)" && exit 1
    echo "$out" | grep -q 'No OS keyring' || exit 1
    echo test-client | "$B" auth login --with-token >/dev/null 2>&1 && exit 1
    [ -z "$(find "$home" -type f)" ] )
}
check 'no keyring: login refuses, no file' 'no_keyring'
# Browser login: OAuth code + PKCE with Clerk on the loopback listener, then a
# bearer token (no signature) that refreshes once it expires.
browser_login() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config"
    export LORIKEET_BASE_URL=http://localhost:4010 LORIKEET_CLERK_ISSUER=http://localhost:4010
    export LORIKEET_CLERK_CLIENT_ID=test-cli-client BROWSER="$(cd "$(dirname "$0")" && pwd)/fake-browser.sh"
    timeout 30 "$B" auth login </dev/null >/dev/null 2>&1
    "$B" --base-url http://localhost:4010 whoami | tee /dev/stderr | grep -q ada@example.com
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1
    # A project's .env with an API key pair must not take priority over the login.
    ( cd "$(mktemp -d)" && printf 'LORIKEET_CLIENT_ID=test-client\nLORIKEET_CLIENT_SECRET=revoked\n' > .env
      "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1 ) || exit 1
    # A key pair the shell exports still wins, and the CLI says so.
    LORIKEET_CLIENT_ID=test-client LORIKEET_CLIENT_SECRET=test-secret \
      "$B" --base-url http://localhost:4010 --format json concierges get cng_1 2>&1 >/dev/null | grep -q 'from your shell' || exit 1
    # An older --with-token secret in the keyring must not sign a login token.
    echo stale-secret | "$B" auth login --with-token --scheme lorikeetSignatureAuthV1 >/dev/null 2>&1
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1
    sleep 2
    "$B" --base-url http://localhost:4010 --format json concierges get cng_1 | grep -q cng_1 )
}
check 'browser login (OAuth PKCE) + refresh' 'browser_login'
