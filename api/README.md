# Concital API (Go)

Padrões em `../docs/arquitetura.md`. Go 1.27 (instalado em `~/.local/go`; ponha `~/.local/go/bin` no `PATH`).

## Rodar local (sem Docker)

```bash
go run ./cmd/devdb      # Postgres 18 embutido na porta 5433, migrações + semente; Ctrl+C para parar
# em outro terminal, com a DATABASE_URL que o devdb imprimiu:
DATABASE_URL='postgres://concital_app:concital_app_dev@localhost:5433/concital?sslmode=disable' \
  JWT_SECRET='so-para-desenvolvimento-local-0123456789' go run ./cmd/api
curl localhost:8080/api/v1/catalog
# e o app lendo a API (em app/):
npm run start:api
```

Na primeira vez, o devdb baixa os binários do Postgres (~30 MB, guardados em `~/.embedded-postgres-go`).
Os dados ficam em `.devdb/` (fora do git); apague a pasta para recomeçar.

## Comandos

| Comando | O que faz |
|---|---|
| `go test ./...` | testes: domínio, HTTP e, contra Postgres real embutido, SQL e RLS |
| `go run ./cmd/devdb` | banco local de desenvolvimento |
| `go run ./cmd/api` | a API (`DATABASE_URL`, `JWT_SECRET` com 32+ caracteres, `PORT` padrão 8080, `CORS_ORIGINS` com os endereços do app em outro domínio); `healthcheck` confere a que está no ar |
| `go run ./cmd/migrate` | papéis e migrações, como dono (`OWNER_DATABASE_URL`); `APP_DB_PASSWORD` troca a senha do papel da API |
| `go run ./cmd/seed` | importa `../app/public/catalogo/salvador.json`, como dono (`OWNER_DATABASE_URL`) |

## Rotas

| Rota | Resposta |
|---|---|
| `GET /api/v1/catalog` | o catálogo, no mesmo formato do JSON semente do app |
| `POST /api/v1/auth/register`, `/login` | cria a conta ou entra: access token (15 min), refresh token (60 dias) e o nome |
| `POST /api/v1/auth/refresh`, `/logout` | troca o refresh token por uma sessão nova (ele vale uma vez só), ou a encerra |
| `POST /api/v1/reports` (login) | publica um relato, com o tipo da experiência (`kind`: `food`, sempre com prato, `service` ou `custom`) e o bairro se a pessoa disser; cria o lugar e o prato se forem novos. Com nomes parecidos, 409 `similar` e a lista; `confirmed: true` cria assim mesmo |
| `PUT` e `DELETE /api/v1/reports/{id}/star` (login) | dá ou tira a estrela |
| `GET /healthz` | `{"status":"ok"}` se o banco responde |

## Banco

- **Dois papéis:** `postgres` (dono: migrações e semente) e `concital_app` (a API, sem privilégio de dono,
  para o RLS valer). A senha `concital_app_dev` é só de
  desenvolvimento: em produção, o `migrate` a troca por `APP_DB_PASSWORD`.
- **RLS:** o catálogo é de leitura pública; a API só insere lugar, prato e relato em nome de quem está logado, e nunca
  altera um cadastro. `users` e `interactions` só mostram e
  aceitam linhas do usuário da requisição (`SET LOCAL app.current_user`). Sem login, nada.
- **Ocultar** um relato, prato ou lugar da comunidade, como dono do banco (some na hora, com tudo o que depende dele):
  `UPDATE reports SET hidden_at = now() WHERE id = '...';` (ou `dishes`, `places`; `NULL` desfaz).
