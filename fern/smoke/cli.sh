#!/usr/bin/env bash
# Gate: the generated CLI signs requests and streams SSE. Start fern/smoke/mock-server.mjs first.
set -euo pipefail
B="$(dirname "$0")/../../.fern-out/cli/target/debug/lorikeet"
export LORIKEET_CLIENT_ID=test-client LORIKEET_CLIENT_SECRET=test-secret
run() { "$B" --base-url http://localhost:4010 --format json "$@"; }
run concierges create --name Support --description Billing | grep -q Support && echo "PASS POST signed"
run concierges update --concierge-id cng_1 --name S2 | grep -q S2 && echo "PASS PATCH signed"
run concierges get --concierge-id cng_1 | grep -q cng_1 && echo "PASS GET signed"
run concierges delete --concierge-id cng_1 >/dev/null && echo "PASS DELETE signed"
[ "$("$B" --base-url http://localhost:4010 --format jsonl conversation streamEvents --conversation-id c1 | wc -l)" = 2 ] && echo "PASS SSE streamEvents"
