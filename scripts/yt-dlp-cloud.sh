#!/bin/sh
set -eu
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
exec "$ROOT/.nazzil-bin/yt-dlp" --js-runtimes node "$@"
