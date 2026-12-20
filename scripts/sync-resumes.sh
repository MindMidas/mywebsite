#!/usr/bin/env bash
set -euo pipefail

# Download only the public-facing PDFs from the private resume repository.
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
repo="${1:-${RESUMES_REPO:-}}"
if [[ -z "$repo" ]]; then
  echo 'Usage: bash scripts/sync-resumes.sh OWNER/REPOSITORY' >&2
  exit 2
fi
ref="$(gh api "repos/$repo/commits/HEAD" --jq '.sha')"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

download() {
  local source="$1" target="$2"
  gh api "repos/$repo/contents/$source?ref=$ref" | python3 -c '
import base64, hashlib, json, sys
entry = json.load(sys.stdin)
data = base64.b64decode(entry["content"])
digest = hashlib.sha1(b"blob " + str(len(data)).encode() + b"\0" + data).hexdigest()
if digest != entry["sha"]:
    raise ValueError("Downloaded file does not match the GitHub blob")
sys.stdout.buffer.write(data)
' > "$tmp/$target"
  if [[ "$(head -c 5 "$tmp/$target")" != '%PDF-' ]]; then
    echo "Expected a PDF for $source; leaving website resumes untouched." >&2
    exit 1
  fi
}

download Paul_Mancion_SWE_Resume.pdf PaulMancion_Resume_FullStack.pdf
download Paul_Mancion_AI_Resume.pdf PaulMancion_Resume_AI.pdf

# Both downloads must succeed before either public file is replaced.
cp "$tmp/PaulMancion_Resume_FullStack.pdf" "$root/public/PaulMancion_Resume_FullStack.pdf"
cp "$tmp/PaulMancion_Resume_AI.pdf" "$root/public/PaulMancion_Resume_AI.pdf"
echo "Updated website PDFs from resume source commit $ref."
