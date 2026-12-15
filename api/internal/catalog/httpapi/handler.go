package httpapi

import (
	"context"
	"net/http"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
	"github.com/Perolanegra/concital/api/internal/platform/httpx"
)

// CatalogReader é o que o handler precisa (interface definida por quem usa; o app.Service a cumpre).
type CatalogReader interface {
	Catalog(ctx context.Context) (domain.Catalog, error)
}

// Handler expõe o catálogo por HTTP.
type Handler struct {
	reader CatalogReader
}

// NewHandler recebe o caso de uso por construtor.
func NewHandler(reader CatalogReader) *Handler { return &Handler{reader: reader} }

// Routes registra as rotas; wrap aplica a transação por requisição.
func (h *Handler) Routes(mux *http.ServeMux, wrap func(http.Handler) http.Handler) {
	mux.Handle("GET /api/v1/catalog", wrap(http.HandlerFunc(h.catalog)))
}

func (h *Handler) catalog(w http.ResponseWriter, r *http.Request) {
	c, err := h.reader.Catalog(r.Context())
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	httpx.WriteJSON(w, http.StatusOK, ToDTO(c))
}
