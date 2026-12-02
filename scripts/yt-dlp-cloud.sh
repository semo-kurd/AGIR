#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
exec "$ROOT/vendor/yt-dlp/yt-dlp" --js-runtimes node "$@"
