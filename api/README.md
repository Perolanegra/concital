# Concital API (Go)

Padrões em `../docs/arquitetura.md`. Go 1.27 (instalado em `~/.local/go`; ponha `~/.local/go/bin` no `PATH`).

## Rodar local (sem Docker)

```bash
go run ./cmd/devdb      # Postgres 18 embutido na porta 5433, migrações + semente; Ctrl+C para parar
# em outro terminal, com a DATABASE_URL que o devdb imprimiu:
DATABASE_URL='postgres://concital_app:concital_app_dev@localhost:5433/concital?sslmode=disable' go run ./cmd/api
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
| `go run ./cmd/api` | a API (`DATABASE_URL`, `PORT` padrão 8080) |
| `go run ./cmd/migrate` | papéis e migrações, como dono (`OWNER_DATABASE_URL`) |
| `go run ./cmd/seed` | importa `../app/public/catalogo/salvador.json`, como dono (`OWNER_DATABASE_URL`) |

## Rotas

| Rota | Resposta |
|---|---|
| `GET /api/v1/catalog` | o catálogo, no mesmo formato do JSON semente do app |
| `GET /healthz` | `{"status":"ok"}` se o banco responde |

## Banco

- **Dois papéis:** `postgres` (dono: migrações e semente) e `concital_app` (a API, sem privilégio de dono,
  para o RLS valer). A senha `concital_app_dev` é só de desenvolvimento.
- **RLS:** o catálogo é de leitura pública e a API não escreve nele. `users` e `interactions` só mostram e
  aceitam linhas do usuário da requisição (`SET LOCAL app.current_user`). Sem login, nada.
