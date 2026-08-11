#!/usr/bin/env bash
#
# Cria labels, milestones e issues do backlog no GitHub a partir de docs/BACKLOG.md.
#
#   ./scripts/create-github-issues.sh            # dry-run: só mostra o que faria
#   ./scripts/create-github-issues.sh --create   # cria de verdade
#
# Requer: gh (GitHub CLI) autenticado — `gh auth login`.
# A criação de issues NÃO é idempotente: rodar --create duas vezes duplica tudo.

set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKLOG="${BACKLOG:-$ROOT/docs/BACKLOG.md}"
MODE="dry-run"

case "${1:-}" in
  --create)  MODE="create" ;;
  --dry-run|"") MODE="dry-run" ;;
  -h|--help) sed -n '2,12p' "${BASH_SOURCE[0]}" | sed 's/^# \{0,1\}//'; exit 0 ;;
  *) echo "Argumento desconhecido: $1 (use --create ou --dry-run)" >&2; exit 2 ;;
esac

[[ -f "$BACKLOG" ]] || { echo "Backlog não encontrado: $BACKLOG" >&2; exit 1; }

# label|cor|descrição
LABELS=(
  "P0|b60205|Bloqueia o resto do backlog"
  "P1|d93f0b|Necessário para o produto fazer sentido"
  "P2|fbca04|Incremento de valor, pode esperar"
  "infra|6f42c1|Build, dependências, tipos, CI"
  "ui|1d76db|Layout, componentes, estilo"
  "auth|0e8a16|Login e sessão"
  "teams|0052cc|Multiequipes e cadastro"
  "matchmaking|006b75|Radar, filtros, desafios"
  "club-profile|d4c5f9|Página do clube"
  "competitions|f9d0c4|Rodadas e classificação"
  "test|bfd4f2|Testes automatizados"
)

milestone_title() {
  case "$1" in
    M1) echo "M1 — Fundação de UI" ;;
    M2) echo "M2 — Autenticação e Acesso" ;;
    M3) echo "M3 — Gestão Multiequipes" ;;
    M4) echo "M4 — Radar e Matchmaking Regional" ;;
    M5) echo "M5 — Perfil do Clube" ;;
    M6) echo "M6 — Central de Competições" ;;
    M7) echo "M7 — Qualidade e CI" ;;
    *) echo "" ;;
  esac
}

if [[ "$MODE" == "create" ]]; then
  command -v gh >/dev/null 2>&1 || { echo "gh não encontrado. Instale o GitHub CLI: https://cli.github.com" >&2; exit 1; }
  gh auth status >/dev/null 2>&1 || { echo "gh não autenticado. Rode: gh auth login" >&2; exit 1; }
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# Fatia o backlog: cada issue vira <NN>.title / <NN>.meta / <NN>.body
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
    if (!have_title) next                       # ignora linhas antes do título
    print $0 >> sprintf("%s/%02d.body", outdir, n)
  }
' "$BACKLOG"

shopt -s nullglob
titles=("$TMP"/*.title)
(( ${#titles[@]} > 0 )) || { echo "Nenhuma issue encontrada em $BACKLOG" >&2; exit 1; }

echo "Backlog: $BACKLOG"
echo "Issues encontradas: ${#titles[@]}"
echo "Modo: $MODE"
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
      echo "  ok  $title (novo, #$number)"
    else
      echo "  --  $title (já existe, #$number)"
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
    echo "  !!  $title — milestone inválida ('$ms_slug'), pulando" >&2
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
    printf '      labels: %s | milestone: %s | corpo: %s linhas\n' \
      "${labels:-—}" "$ms_title" "$(printf '%s\n' "$body" | wc -l | tr -d ' ')"
  fi
done
echo

if [[ "$MODE" == "create" ]]; then
  echo "Concluído: $created issues criadas."
else
  echo "Dry-run: nada foi criado. Rode com --create para publicar."
fi
