# shellcheck shell=bash
# Comum aos scripts de produção. Tudo mora em CONCITAL_HOME, que é do root.
set -Eeuo pipefail

CONCITAL_HOME="${CONCITAL_HOME:-/opt/concital}"

die() {
  echo "erro: $*" >&2
  exit 1
}

# Um deploy, um backup e uma restauração nunca rodam ao mesmo tempo.
lock() {
  exec 9> "$CONCITAL_HOME/operation.lock"
  flock -w "$1" 9 || die "outra operação está em andamento"
}

valid_sha() { [[ "$1" =~ ^[0-9a-f]{40}$ ]]; }

# A versão guardada em active_sha ou previous_sha; vazio se não houver.
saved_sha() {
  local sha=""
  [[ ! -f "$CONCITAL_HOME/$1" ]] || sha="$(< "$CONCITAL_HOME/$1")"
  ! valid_sha "$sha" || echo "$sha"
}

# compose <sha> <argumentos do docker compose>
compose() {
  IMAGE_TAG="$1" docker compose -f "$CONCITAL_HOME/compose.yml" "${@:2}"
}
