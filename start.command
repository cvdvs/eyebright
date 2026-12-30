#!/bin/sh
# Double-click to start Eyebright on a Mac.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo "Eyebright needs Node. Get it at https://nodejs.org, then open this file again."
  exit 1
fi
exec node server/start.mjs --open
