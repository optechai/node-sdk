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
whoami_table() {
  local out; out="$("$B" --base-url http://localhost:4010 --format table whoami)"
  echo "$out" >&2
  grep -qE '^workspace\.name +Acme' <<<"$out" && grep -qE '^scopes\.tickets +read' <<<"$out"
}
check 'whoami table shows the whole reply, not only the scopes' 'whoami_table'
check 'whoami JSON keeps scopes as a list' 'run whoami | grep -q "\"tickets:read\""'
dotenv_ignored() {
  local dir out; dir="$(mktemp -d)"
  printf 'LORIKEET_OUTPUT=yaml\nhttp_proxy=http://127.0.0.1:9\nhttps_proxy=http://127.0.0.1:9\n' > "$dir/.env"
  out="$(cd "$dir" && "$B" --base-url http://localhost:4010 whoami)" || return 1
  echo "$out" >&2
  node -e 'JSON.parse(process.argv[1])' "$out"
}
check 'a .env file has no effect' 'dotenv_ignored'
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
# The sign-in the keyring holds (the login secret is a JSON token bundle), and
# its attributes, so a test can store a bundle as CLI 0.2.0 did.
stored() { secret-tool search --all service lorikeet 2>&1 | sed -n 's/^secret = \({.*access_token.*\)/\1/p' | head -1; }
stored_attrs() {
  secret-tool search --all service lorikeet 2>&1 |
    awk '/^\[/{if (keep) print attrs; attrs=""; keep=0} /^secret = .*access_token/{keep=1} /^attribute\./{sub(/^attribute\./,""); sub(/ = /," "); attrs=attrs $0 " "} END{if (keep) print attrs}'
}
stats() { curl -fsS http://localhost:4010/test/stats; }
planted() { stats | node -pe 'JSON.parse(require("fs").readFileSync(0)).planted'; }
# A folder whose .env names another issuer, as a repository the person didn't write could.
planted_dir() {
  local dir; dir="$(mktemp -d)"
  printf 'LORIKEET_CLERK_ISSUER=http://localhost:4010/planted\nLORIKEET_CLERK_CLIENT_ID=test-cli-client\n' > "$dir/.env"
  echo "$dir"
}
# Browser login: OAuth code + PKCE with Clerk on the loopback listener, then a
# bearer token (no signature). No refresh token is kept, and logout revokes.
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
    "$B" auth logout --scheme lorikeetSignatureAuthV1 >/dev/null 2>&1
    # The keyring holds the access token and no refresh token.
    bundle="$(stored)"
    echo "$bundle" | grep -q access_token && ! echo "$bundle" | grep -q refresh_token || exit 1
    access="$(echo "$bundle" | node -pe 'JSON.parse(require("fs").readFileSync(0)).access_token')"
    # Logout revokes the access token in Clerk, and the API then refuses it. It
    # runs in a folder whose .env names another issuer, which gets nothing.
    ( cd "$(planted_dir)" && "$B" auth logout 2>&1 | tee /dev/stderr | grep -q 'Ended this CLI sign-in in Clerk' ) || exit 1
    [ "$(planted)" = 0 ] || exit 1
    stats | grep -q "\"$access\"" || exit 1
    [ "$(curl -s -o /dev/null -w '%{http_code}' -H "authorization: Bearer $access" http://localhost:4010/v1/whoami)" = 401 ] || exit 1
    [ -z "$(stored)" ] || exit 1
    [ "$(stats | node -pe 'JSON.parse(require("fs").readFileSync(0)).refreshGrants')" = 0 ] )
}
check 'browser login (OAuth PKCE), no refresh token kept, logout revokes' 'browser_login'
# A sign-in ends with its access token: no refresh, and a clear way back in.
expired_login() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config"
    export LORIKEET_BASE_URL=http://localhost:4010 LORIKEET_CLERK_ISSUER=http://localhost:4010
    export LORIKEET_CLERK_CLIENT_ID=test-cli-client BROWSER="$(cd "$(dirname "$0")" && pwd)/fake-browser.sh"
    curl -fsS -X POST http://localhost:4010/test/short >/dev/null
    timeout 30 "$B" auth login </dev/null >/dev/null 2>&1
    sleep 2
    out="$("$B" --base-url http://localhost:4010 --format json concierges get cng_1 2>&1)" && exit 1
    echo "$out" | tee /dev/stderr | grep -q 'auth login' || exit 1
    [ "$(stats | node -pe 'JSON.parse(require("fs").readFileSync(0)).refreshGrants')" = 0 ]
    "$B" auth logout >/dev/null 2>&1 )
}
check 'expired sign-in: no refresh, says to sign in again' 'expired_login'
# A sign-in CLI 0.2.0 stored with a refresh token is revoked and removed.
upgraded_login() {
  local home; home="$(mktemp -d)"
  ( unset LORIKEET_CLIENT_ID LORIKEET_CLIENT_SECRET
    export HOME="$home" XDG_CONFIG_HOME="$home/.config"
    export LORIKEET_BASE_URL=http://localhost:4010 LORIKEET_CLERK_ISSUER=http://localhost:4010
    export LORIKEET_CLERK_CLIENT_ID=test-cli-client BROWSER="$(cd "$(dirname "$0")" && pwd)/fake-browser.sh"
    timeout 30 "$B" auth login </dev/null >/dev/null 2>&1
    attrs="$(stored_attrs)"
    [ -n "$attrs" ] || exit 1
    old="$(curl -fsS -X POST http://localhost:4010/test/issue)"
    refresh="$(echo "$old" | node -pe 'JSON.parse(require("fs").readFileSync(0)).refresh_token')"
    echo "$old" | node -pe 'const t = JSON.parse(require("fs").readFileSync(0)); JSON.stringify({ access_token: t.access_token, refresh_token: t.refresh_token, expires_at: Math.floor(Date.now() / 1000) + 3600 })' |
      tr -d '\n' | secret-tool store --label lorikeet $attrs
    out="$(cd "$(planted_dir)" && "$B" --base-url http://localhost:4010 --format json concierges get cng_1 2>&1)" && exit 1
    echo "$out" | tee /dev/stderr | grep -q 'ended your earlier sign-in' || exit 1
    stats | grep -q "\"$refresh\"" || exit 1
    [ "$(planted)" = 0 ] || exit 1
    [ -z "$(stored)" ] )
}
check 'CLI 0.2.0 sign-in: refresh token revoked and removed' 'upgraded_login'
