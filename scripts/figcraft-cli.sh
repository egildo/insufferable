#!/bin/sh
# Starts figcraft-cli as @toghen/figma asks, "figcraft-cli mcp", with what figcraft-cli 0.20.0 requires of a session
# without a window and Toghen does not pass yet: --headless, the checkout as the folder it may read, and its figcraft
# folder, where the library is written, as the only one it may write. The folders are found from this script's own
# place, so it works in any checkout. scripts/figcraft.mjs names it in FIGCRAFT_CLI unless that is already set.
# ponytail: goes when @toghen/figma passes these flags itself.
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
exec figcraft-cli "$@" --headless --automation-read-root "$root" --automation-write-root "$root/figcraft"
