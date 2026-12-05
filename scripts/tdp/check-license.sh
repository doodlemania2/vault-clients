#!/usr/bin/env bash
# License guard: this fork is GPL-3.0 only. The upstream /bitwarden_license
# directory (Bitwarden License v1.0) must not exist, be referenced, or be imported.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"
fail=0
self="scripts/tdp/check-license.sh"

# 1. No directory named bitwarden_license anywhere in the working tree.
dirs=$(find . -type d -name bitwarden_license -not -path './node_modules/*' -not -path './.git/*' -print)
if [ -n "$dirs" ]; then
  echo "FAIL: a bitwarden_license directory exists:"
  echo "$dirs" | sed 's/^/  /'
  fail=1
fi

# 2. No tracked file carries the Bitwarden License in its first 30 lines.
#    git grep narrows to candidates fast; only those get the head -n 30 check.
hits=""
while IFS= read -r f; do
  case "$f" in "$self"|LICENSE.txt) continue ;; esac
  [ -f "$f" ] || continue
  if head -n 30 -- "$f" | grep -aqE 'Bitwarden License v1\.0|LICENSE_BITWARDEN'; then
    hits="$hits$f"$'\n'
  fi
done < <(git grep -lIE 'Bitwarden License v1\.0|LICENSE_BITWARDEN' || true)
if [ -n "$hits" ]; then
  echo "FAIL: files carry a Bitwarden License header or reference LICENSE_BITWARDEN:"
  printf '%s' "$hits" | sed 's/^/  /'
  fail=1
fi

# 3. No import/require/from path under apps/ or libs/ points at bitwarden_license or @bitwarden/bit-*.
imports=$(git grep -nIE \
  "(from[[:space:]]+|import[[:space:]]*\(?[[:space:]]*|require\([[:space:]]*|import[[:space:]]+)[\"'][^\"']*(bitwarden_license|@bitwarden/bit-)" \
  -- apps libs ':!*/locales/*' 2>/dev/null || true)
if [ -n "$imports" ]; then
  echo "FAIL: imports of bitwarden_license or @bitwarden/bit-* packages:"
  echo "$imports" | sed 's/^/  /'
  fail=1
fi

if [ "$fail" -ne 0 ]; then
  exit 1
fi
echo "OK: no Bitwarden License content, directory, or imports found."
