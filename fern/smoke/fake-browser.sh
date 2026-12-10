#!/usr/bin/env bash
# Stands in for the browser in `lorikeet auth login`: the mock approves the
# authorize URL, then this hands the code to the CLI's loopback listener.
# Returns at once, because the CLI waits for the callback.
set -euo pipefail
(
  redirect="$(curl -fsS --data-urlencode "url=$1" http://localhost:4010/test/approve)"
  curl -fsS "$redirect" >/dev/null
) >/dev/null 2>&1 &
