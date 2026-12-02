#!/usr/bin/env bash
# Tags every version in src/config/version.ts history that has no tag yet, on the commit where it first appeared.
# Needs gh and GH_TOKEN and GITHUB_REPOSITORY (set in the workflow). Runs in CI after each push to main (.github/workflows/tag.yml). Local dry run: tools/tag-versions.sh --dry
# MIN is the first version that gets a tag. Older commits cannot be tagged by the Actions token (their workflow files differ from main's), so v0.128.0 to v0.160.0 stay untagged.
set -euo pipefail
MIN="0.161.0"
DRY="${1:-}"
declare -A seen
for c in $(git log --reverse --format=%H -- src/config/version.ts); do
  v=$(git show "$c:src/config/version.ts" 2>/dev/null | sed -n "s/.*VERSION = '\([^']*\)'.*/\1/p" | head -1)
  [ -z "$v" ] && continue
  [ -n "${seen[$v]:-}" ] && continue
  seen[$v]=1
  [ "$(printf '%s\n%s\n' "$MIN" "$v" | sort -V | head -1)" = "$MIN" ] || continue
  if git ls-remote --exit-code --tags origin "refs/tags/v$v" >/dev/null 2>&1; then continue; fi
  echo "tag v$v -> ${c:0:7}"
  # REST, not git push: a push of tags is refused for an Actions token when old commits touched .github/workflows
  [ "$DRY" = "--dry" ] || gh api -X POST "repos/${GITHUB_REPOSITORY}/git/refs" -f ref="refs/tags/v$v" -f sha="$c" --silent || echo "could not tag v$v"
done
