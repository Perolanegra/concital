package postgres

import (
	"context"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
	"github.com/Perolanegra/concital/api/internal/platform/db"
)

// Import grava um catálogo já validado pelo domínio (semente da planilha). Roda como dono do banco;
// rodar de novo atualiza o que mudou, não duplica nada e não mexe nas estrelas que os relatos já receberam.
func Import(ctx context.Context, q db.Querier, c domain.Catalog) error {
	for _, p := range c.Places() {
		if _, err := q.Exec(ctx, `INSERT INTO places (id, name, aliases, neighborhood, address, payment, good_to_know)
			VALUES ($1, $2, $3, $4, $5, $6, $7)
			ON CONFLICT (id) DO UPDATE SET name = $2, aliases = $3, neighborhood = $4, address = $5, payment = $6,
				good_to_know = $7, updated_at = now()`,
			p.ID(), p.Name(), p.Aliases(), p.Neighborhood(), p.Address(), p.Payment(), p.GoodToKnow()); err != nil {
			return err
		}
	}
	for i, d := range c.Dishes() {
		if _, err := q.Exec(ctx, `INSERT INTO dishes (id, place_id, name, signature, price_approx, portion, tags, position)
			VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
			ON CONFLICT (id) DO UPDATE SET place_id = $2, name = $3, signature = $4, price_approx = $5, portion = $6,
				tags = $7, position = $8, updated_at = now()`,
			d.ID(), d.PlaceID(), d.Name(), d.Signature(), d.PriceApprox(), d.Portion(), d.Tags(), i); err != nil {
			return err
		}
		for _, r := range d.Reports() {
			if _, err := q.Exec(ctx, `INSERT INTO reports (id, dish_id, place_id, author_name, body, stars, rating, neighborhood)
				VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
				ON CONFLICT (id) DO UPDATE SET dish_id = $2, place_id = $3, author_name = $4, body = $5, rating = $7, neighborhood = $8`,
				r.ID(), d.ID(), d.PlaceID(), r.Author(), r.Text(), r.Stars(), r.Rating(), r.Neighborhood()); err != nil {
				return err
			}
		}
	}
	for _, l := range c.Lists() {
		if _, err := q.Exec(ctx, `INSERT INTO lists (id, name, description) VALUES ($1, $2, $3)
			ON CONFLICT (id) DO UPDATE SET name = $2, description = $3`, l.ID(), l.Name(), l.Description()); err != nil {
			return err
		}
		if _, err := q.Exec(ctx, `DELETE FROM list_dishes WHERE list_id = $1`, l.ID()); err != nil {
			return err
		}
		for i, dishID := range l.DishIDs() {
			if _, err := q.Exec(ctx, `INSERT INTO list_dishes (list_id, dish_id, position) VALUES ($1, $2, $3)`, l.ID(), dishID, i); err != nil {
				return err
			}
		}
	}
	return nil
}
