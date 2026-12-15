package postgres

import (
	"context"
	"encoding/json"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Perolanegra/concital/api/internal/catalog/httpapi"
	"github.com/Perolanegra/concital/api/internal/platform/db"
)

// SeedFromFile importa o JSON do catálogo (gerado do CSV por `npm run seed` no app), validando tudo pelo
// domínio antes de gravar. Roda como dono do banco.
func SeedFromFile(ctx context.Context, owner *pgxpool.Pool, file string) error {
	raw, err := os.ReadFile(file)
	if err != nil {
		return err
	}
	var dto httpapi.CatalogDTO
	if err := json.Unmarshal(raw, &dto); err != nil {
		return err
	}
	catalog, err := httpapi.FromDTO(dto)
	if err != nil {
		return err
	}
	return db.WithTx(ctx, owner, "", func(ctx context.Context) error {
		q, err := db.From(ctx)
		if err != nil {
			return err
		}
		return Import(ctx, q, catalog)
	})
}
