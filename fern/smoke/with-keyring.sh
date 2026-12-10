#!/usr/bin/env bash
# Runs a command inside a private D-Bus session with an unlocked gnome-keyring
# Secret Service, the way a Linux desktop provides one. Needs dbus and gnome-keyring.
set -euo pipefail
export HOME="$(mktemp -d)"
exec dbus-run-session -- bash -c '
  echo -n smoke | gnome-keyring-daemon --unlock --components=secrets --daemonize >/dev/null
  sleep 1
  exec "$@"' _ "$@"
