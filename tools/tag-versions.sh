#!/usr/bin/env bash
# Tags every version in src/config/version.ts history that has no tag yet, on the commit where it first appeared.
# Runs in CI after each push to main (.github/workflows/tag.yml). Local dry run: tools/tag-versions.sh --dry
# MIN is the first version that gets a tag (older history stays untagged).
set -euo pipefail
MIN="0.128.0"
DRY="${1:-}"
declare -A seen
for c in $(git log --reverse --format=%H -- src/config/version.ts); do
  v=$(git show "$c:src/config/version.ts" 2>/dev/null | sed -n "s/.*VERSION = '\([^']*\)'.*/\1/p" | head -1)
  [ -z "$v" ] && continue
  [ -n "${seen[$v]:-}" ] && continue
  seen[$v]=1
  [ "$(printf '%s\n%s\n' "$MIN" "$v" | sort -V | head -1)" = "$MIN" ] || continue
  if git rev-parse -q --verify "refs/tags/v$v" >/dev/null; then continue; fi
  echo "tag v$v -> ${c:0:7}"
  [ "$DRY" = "--dry" ] || git tag "v$v" "$c"
done
[ "$DRY" = "--dry" ] || git push -q origin --tags
