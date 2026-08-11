#!/usr/bin/env bash
#
# Creates the backlog labels, milestones and issues on GitHub from docs/BACKLOG.md.
#
#   ./scripts/create-github-issues.sh            # dry-run: only prints what it would do
#   ./scripts/create-github-issues.sh --create   # actually creates them
#
# Requires: gh (GitHub CLI) authenticated — `gh auth login`.
# Issue creation is NOT idempotent: running --create twice duplicates everything.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKLOG="${BACKLOG:-$ROOT/docs/BACKLOG.md}"
MODE="dry-run"

case "${1:-}" in
  --create)  MODE="create" ;;
  --dry-run|"") MODE="dry-run" ;;
  -h|--help) sed -n '2,12p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 0 ;;
  *) echo "Unknown argument: $1 (use --create or --dry-run)" >&2; exit 2 ;;
esac

[[ -f "$BACKLOG" ]] || { echo "Backlog not found: $BACKLOG" >&2; exit 1; }

# label|color|description
LABELS=(
  "P0|b60205|Blocks the rest of the backlog"
  "P1|d93f0b|Required for the product to make sense"
  "P2|fbca04|Adds value, can wait"
  "infra|6f42c1|Build, dependencies, types, CI"
  "ui|1d76db|Layout, components, styling"
  "auth|0e8a16|Login and session"
  "teams|0052cc|Multi-team management and registration"
  "matchmaking|006b75|Radar, filters, challenges"
  "club-profile|d4c5f9|Club page"
  "competitions|f9d0c4|Rounds and standings"
  "test|bfd4f2|Automated tests"
)

milestone_title() {
  case "$1" in
    M1) echo "M1 — UI Foundation" ;;
    M2) echo "M2 — Access and Authentication" ;;
    M3) echo "M3 — Multi-Team Management" ;;
    M4) echo "M4 — Radar and Regional Matchmaking" ;;
    M5) echo "M5 — Club Profile" ;;
    M6) echo "M6 — Competition Center" ;;
    M7) echo "M7 — Quality and CI" ;;
    *) echo "" ;;
  esac
}

if [[ "$MODE" == "create" ]]; then
  command -v gh >/dev/null 2>&1 || { echo "gh not found. Install the GitHub CLI: https://cli.github.com" >&2; exit 1; }
  gh auth status >/dev/null 2>&1 || { echo "gh is not authenticated. Run: gh auth login" >&2; exit 1; }
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Slices the backlog: each issue becomes <NN>.title / <NN>.meta / <NN>.body
awk -v outdir="$TMP" '
  /<!--issue-->/      { n++; have_title=0; have_meta=0; inside=1; next }
  /<!--\/issue-->/    { inside=0; next }
  inside {
    if (!have_title && /^### /) {
      t = substr($0, 5)
      print t > sprintf("%s/%02d.title", outdir, n)
      have_title = 1
      next
    }
    if (!have_meta && /^<!--meta /) {
      m = $0
      sub(/^<!--meta /, "", m); sub(/-->[[:space:]]*$/, "", m)
      print m > sprintf("%s/%02d.meta", outdir, n)
      have_meta = 1
      next
    }
    if (!have_title) next                       # skip lines before the title
    print $0 >> sprintf("%s/%02d.body", outdir, n)
  }
' "$BACKLOG"

shopt -s nullglob
titles=("$TMP"/*.title)
(( ${#titles[@]} > 0 )) || { echo "No issue found in $BACKLOG" >&2; exit 1; }

echo "Backlog: $BACKLOG"
echo "Issues found: ${#titles[@]}"
echo "Mode: $MODE"
echo

# ── Labels ────────────────────────────────────────────────────────────────────
echo "── Labels ──"
for entry in "${LABELS[@]}"; do
  IFS='|' read -r name color desc <<<"$entry"
  if [[ "$MODE" == "create" ]]; then
    gh label create "$name" --color "$color" --description "$desc" --force >/dev/null
    echo "  ok  $name"
  else
    echo "  +   $name (#$color) — $desc"
  fi
done
echo

# ── Milestones ────────────────────────────────────────────────────────────────
echo "── Milestones ──"
declare -A MS_NUMBER=()
existing=""
if [[ "$MODE" == "create" ]]; then
  existing="$(gh api --paginate repos/:owner/:repo/milestones -q '.[] | "\(.number)\t\(.title)"' 2>/dev/null || true)"
fi
for slug in M1 M2 M3 M4 M5 M6 M7; do
  title="$(milestone_title "$slug")"
  if [[ "$MODE" == "create" ]]; then
    number="$(printf '%s\n' "$existing" | awk -F'\t' -v t="$title" '$2==t {print $1; exit}')"
    if [[ -z "$number" ]]; then
      number="$(gh api repos/:owner/:repo/milestones -f title="$title" -q '.number')"
      echo "  ok  $title (new, #$number)"
    else
      echo "  --  $title (already exists, #$number)"
    fi
    MS_NUMBER["$slug"]="$number"
  else
    echo "  +   $title"
  fi
done
echo

# ── Issues ────────────────────────────────────────────────────────────────────
echo "── Issues ──"
created=0
for tf in "${titles[@]}"; do
  base="${tf%.title}"
  title="$(<"$tf")"
  meta=""; [[ -f "$base.meta" ]] && meta="$(<"$base.meta")"
  body=""; [[ -f "$base.body" ]] && body="$(<"$base.body")"

  labels=""; ms_slug=""
  for kv in $meta; do
    case "$kv" in
      labels=*)    labels="${kv#labels=}" ;;
      milestone=*) ms_slug="${kv#milestone=}" ;;
    esac
  done

  ms_title="$(milestone_title "$ms_slug")"
  if [[ -z "$ms_title" ]]; then
    echo "  !!  $title — invalid milestone ('$ms_slug'), skipping" >&2
    continue
  fi

  if [[ "$MODE" == "create" ]]; then
    args=(--title "$title" --body-file "$base.body" --milestone "$ms_title")
    IFS=',' read -ra label_list <<<"$labels"
    for l in "${label_list[@]}"; do
      [[ -n "$l" ]] && args+=(--label "$l")
    done
    url="$(gh issue create "${args[@]}")"
    echo "  ok  $title"
    echo "      $url"
    created=$((created + 1))
  else
    printf '  +   %s\n' "$title"
    printf '      labels: %s | milestone: %s | body: %s lines\n' \
      "${labels:-—}" "$ms_title" "$(printf '%s\n' "$body" | wc -l | tr -d ' ')"
  fi
done
echo

if [[ "$MODE" == "create" ]]; then
  echo "Done: $created issues created."
else
  echo "Dry-run: nothing was created. Run with --create to publish."
fi
