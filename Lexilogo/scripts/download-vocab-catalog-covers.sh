#!/usr/bin/env bash
# Re-fetch all catalog cover sources from Figma, then resize to 1x/2x.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SOURCE="$ROOT/scripts/vocab-catalog-covers-source"
BASE="https://www.figma.com/api/mcp/asset"
mkdir -p "$SOURCE"

download() {
  curl -fsSL --max-time 120 -o "$SOURCE/cover-$1.jpg" "$BASE/$2"
  echo "cover-$1"
}

download 0 1d9b7cda-8943-40ee-95c3-cda49ba3bc3b
download 1 60b7a009-e3f6-492e-a24d-541f61c04f0a
download 2 3ee78ce5-f9f5-4b4b-a48e-9eb362cb5892
download 3 055a65d4-1175-4674-9d56-a3acd4587d2c
download 4 6b6014b1-7775-46f4-be8a-af4023165b1b
download 5 03f124ae-3bc1-4b89-915f-c0dc033de5fc
download 6 421bd091-9b71-45f0-8d9a-8a879da69897
download 7 b2e623f7-96b6-45fc-8b95-d5a458cc05f0
download 8 315c3674-78ca-4082-8bab-e0aa1f351434

python3 "$ROOT/scripts/resize-vocab-covers.py"
