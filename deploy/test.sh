#!/usr/bin/env bash
# Ensaio do deploy na CI, com Docker de verdade: senhas, deploy, versão quebrada, backup, restauração e Nginx.
# Precisa da imagem ghcr.io/perolanegra/concital-api:$1 já construída nesta máquina.
set -Eeuo pipefail

sha="$1"
source_dir="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
work="$(mktemp -d)"
export CONCITAL_HOME="$work/home" SKIP_PULL=true
bin="$CONCITAL_HOME/bin"
api=http://127.0.0.1:3334
app=https://perolanegra.github.io

cleanup() {
  docker rm -f concital-nginx >/dev/null 2>&1 || true
  IMAGE_TAG="$sha" docker compose -f "$CONCITAL_HOME/compose.yml" down --volumes >/dev/null 2>&1 || true
}
trap cleanup EXIT
trap 'echo "FALHOU na linha $LINENO" >&2' ERR

step() { echo "== $*"; }
has() { grep -qi -- "$1" <<< "$2" || fail "$3"; }
fail() { echo "FALHOU: $*" >&2; exit 1; }
psql() { IMAGE_TAG="$sha" docker compose -f "$CONCITAL_HOME/compose.yml" exec -T postgres psql -U postgres -d concital -tAc "$1"; }

mkdir -p "$CONCITAL_HOME"
cp -R "$source_dir/bin" "$source_dir/compose.yml" "$CONCITAL_HOME/"

step "senhas geradas uma vez só"
"$bin/configure"
before="$(sha256sum "$CONCITAL_HOME"/secrets/*)"
"$bin/configure"
[[ "$(sha256sum "$CONCITAL_HOME"/secrets/*)" == "$before" ]] || fail "as senhas mudaram"

step "deploy"
"$bin/deploy-release" "$sha"
has Lambreta "$(curl -fsS "$api/api/v1/catalog")" "catálogo sem a semente"
has "access-control-allow-origin: $app" "$(curl -fsSi -H "Origin: $app" "$api/api/v1/catalog")" "CORS não libera o app"
has accessToken "$(curl -fsS -X POST "$api/api/v1/auth/register" -d '{"name":"Ana","email":"ana@example.com","password":"senha-boa-123"}')" "não criou a conta"
! IMAGE_TAG="$sha" docker compose -f "$CONCITAL_HOME/compose.yml" exec -T -e PGPASSWORD=concital_app_dev postgres \
  sh -c 'psql -h "$(hostname -i)" -U concital_app -d concital -c "select 1"' >/dev/null 2>&1 || fail "a senha de desenvolvimento ainda entra"

step "argumento que não é SHA é recusado"
! "$bin/deploy-release" 'latest; id' 2>/dev/null || fail "aceitou um argumento inválido"

step "versão quebrada: volta para a que estava no ar"
broken=0000000000000000000000000000000000000000
printf 'FROM ghcr.io/perolanegra/concital-api:%s\nENTRYPOINT ["/app/inexistente"]\n' "$sha" | \
  docker build -q -t "ghcr.io/perolanegra/concital-api:$broken" - >/dev/null
! "$bin/deploy-release" "$broken" >/dev/null 2>&1 || fail "ativou a versão quebrada"
[[ "$(< "$CONCITAL_HOME/active_sha")" == "$sha" ]] || fail "active_sha mudou"
curl -fsS "$api/healthz" >/dev/null

step "backup e restauração"
printf 'RESTIC_REPOSITORY=%s/restic\nRESTIC_PASSWORD=teste\n' "$work" > "$CONCITAL_HOME/secrets/backup.env"
RESTIC_PASSWORD=teste restic init -q --repo "$work/restic"
"$bin/backup" >/dev/null
psql "DELETE FROM users" >/dev/null
CONFIRM=restaurar "$bin/restore" latest
[[ "$(psql 'SELECT count(*) FROM users')" == 1 ]] || fail "a conta não voltou"
has accessToken "$(curl -fsS -X POST "$api/api/v1/auth/login" -d '{"email":"ana@example.com","password":"senha-boa-123"}')" "a conta restaurada não entra"
"$bin/status" >/dev/null

step "nginx: repassa para a API e limita as tentativas de entrar"
domain=concital.test
letsencrypt="$work/letsencrypt"
mkdir -p "$letsencrypt/live/$domain" "$work/nginx"
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj "/CN=$domain" \
  -keyout "$letsencrypt/live/$domain/privkey.pem" -out "$letsencrypt/live/$domain/fullchain.pem" 2>/dev/null
: > "$letsencrypt/options-ssl-nginx.conf"
openssl dhparam -dsaparam -out "$letsencrypt/ssl-dhparams.pem" 2048 2>/dev/null
sed "s/__DOMAIN__/$domain/g" "$source_dir/nginx/concital-http.conf" > "$work/nginx/default.conf"
docker run --rm -v "$work/nginx:/etc/nginx/conf.d:ro" nginx:1.24 nginx -t -q
sed "s/__DOMAIN__/$domain/g" "$source_dir/nginx/concital.conf" > "$work/nginx/default.conf"
docker run -d --name concital-nginx --network host -v "$work/nginx:/etc/nginx/conf.d:ro" \
  -v "$letsencrypt:/etc/letsencrypt:ro" nginx:1.24 >/dev/null
site=(curl -sk --resolve "$domain:443:127.0.0.1" -o /dev/null -w '%{http_code}\n')
for _ in $(seq 1 20); do [[ "$("${site[@]}" "https://$domain/healthz" || true)" != 200 ]] || break; sleep 0.5; done
[[ "$("${site[@]}" "https://$domain/healthz")" == 200 ]] || fail "o Nginx não chega à API"
login="https://$domain/api/v1/auth/login"
preflights="$(for _ in $(seq 1 20); do
  "${site[@]}" -X OPTIONS -H "Origin: $app" -H 'Access-Control-Request-Method: POST' "$login"
done)"
[[ "$(sort -u <<< "$preflights")" == 204 ]] || fail "a pergunta prévia do navegador foi limitada"
codes="$(for _ in $(seq 1 15); do "${site[@]}" -X POST -d '{"email":"ana@example.com","password":"errada-123"}' "$login"; done)"
[[ "$(head -1 <<< "$codes")" == 401 ]] || fail "a primeira tentativa deveria chegar à API"
grep -q 429 <<< "$codes" || fail "o limite de tentativas não agiu"

echo "ensaio do deploy: tudo certo"
