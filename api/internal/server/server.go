// Package server monta a API: as dependências de cada contexto, por construtor, e as rotas.
package server

import (
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"

	catalogapp "github.com/Perolanegra/concital/api/internal/catalog/app"
	cataloghttp "github.com/Perolanegra/concital/api/internal/catalog/httpapi"
	catalogpg "github.com/Perolanegra/concital/api/internal/catalog/postgres"
	communityapp "github.com/Perolanegra/concital/api/internal/community/app"
	communityhttp "github.com/Perolanegra/concital/api/internal/community/httpapi"
	communitypg "github.com/Perolanegra/concital/api/internal/community/postgres"
	identityapp "github.com/Perolanegra/concital/api/internal/identity/app"
	identityhttp "github.com/Perolanegra/concital/api/internal/identity/httpapi"
	identitypg "github.com/Perolanegra/concital/api/internal/identity/postgres"
	"github.com/Perolanegra/concital/api/internal/platform/httpx"
)

// New devolve a API pronta para servir; corsOrigins são os endereços do app em outro domínio.
func New(pool *pgxpool.Pool, jwtSecret string, corsOrigins ...string) http.Handler {
	tokens := identityapp.NewTokens(jwtSecret)
	tx := func(h http.Handler) http.Handler { return httpx.Transactional(pool, h) }

	mux := http.NewServeMux()
	identityhttp.NewHandler(identityapp.NewService(identitypg.NewAccounts(), tokens)).Routes(mux, tx)
	cataloghttp.NewHandler(catalogapp.NewService(catalogpg.NewRepository())).Routes(mux, tx)
	communityhttp.NewHandler(communityapp.NewService(communitypg.NewReports())).Routes(mux, tx)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		if err := pool.Ping(r.Context()); err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	return httpx.CORS(corsOrigins, httpx.Authenticate(tokens, mux))
}
