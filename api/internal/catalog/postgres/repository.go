// Package postgres implementa a porta do catálogo em SQL (pgx), dentro da transação da requisição.
package postgres

import (
	"context"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
	"github.com/Perolanegra/concital/api/internal/platform/db"
)

// City: o MVP tem uma cidade só.
const City = "Salvador"

// Repository lê o catálogo do banco.
type Repository struct{}

// NewRepository cria o repositório.
func NewRepository() *Repository { return &Repository{} }

var _ domain.Repository = (*Repository)(nil)

// Catalog lê lugares, pratos, relatos e listas, e monta as entidades pelas factories do domínio.
func (Repository) Catalog(ctx context.Context) (domain.Catalog, error) {
	q, err := db.From(ctx)
	if err != nil {
		return domain.Catalog{}, err
	}
	reports, placeReports, err := readReports(ctx, q)
	if err != nil {
		return domain.Catalog{}, err
	}
	places, err := readPlaces(ctx, q, placeReports)
	if err != nil {
		return domain.Catalog{}, err
	}
	listsByDish, dishesByList, err := readListDishes(ctx, q)
	if err != nil {
		return domain.Catalog{}, err
	}
	dishes, err := readDishes(ctx, q, reports, listsByDish)
	if err != nil {
		return domain.Catalog{}, err
	}
	lists, err := readLists(ctx, q, dishesByList)
	if err != nil {
		return domain.Catalog{}, err
	}
	return domain.NewCatalog(City, places, dishes, lists)
}

func readPlaces(ctx context.Context, q db.Querier, reports map[string][]domain.Report) ([]domain.Place, error) {
	rows, err := q.Query(ctx, `SELECT id, name, aliases, neighborhood, address, payment, good_to_know FROM places ORDER BY name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []domain.Place
	for rows.Next() {
		var p domain.PlaceProps
		if err := rows.Scan(&p.ID, &p.Name, &p.Aliases, &p.Neighborhood, &p.Address, &p.Payment, &p.GoodToKnow); err != nil {
			return nil, err
		}
		p.Reports = reports[p.ID]
		place, err := domain.NewPlace(p)
		if err != nil {
			return nil, err
		}
		out = append(out, place)
	}
	return out, rows.Err()
}

// readReports separa os relatos por prato e, os que não têm prato, por lugar. A data só vale para os da comunidade: a
// dos relatos da semente é a da importação. Em report_stars o RLS só deixa ver as estrelas de quem pediu.
func readReports(ctx context.Context, q db.Querier) (byDish, byPlace map[string][]domain.Report, err error) {
	rows, err := q.Query(ctx, `SELECT r.id, r.dish_id, r.place_id, r.body, r.author_name, r.stars, r.rating, r.price_cents, r.neighborhood,
			CASE WHEN r.user_id IS NOT NULL THEN r.created_at END, EXISTS (SELECT FROM report_stars s WHERE s.report_id = r.id)
		FROM reports r ORDER BY r.created_at, r.id`)
	if err != nil {
		return nil, nil, err
	}
	defer rows.Close()
	byDish, byPlace = map[string][]domain.Report{}, map[string][]domain.Report{}
	for rows.Next() {
		var p domain.ReportProps
		var dishID *string
		var placeID string
		if err := rows.Scan(&p.ID, &dishID, &placeID, &p.Text, &p.Author, &p.Stars, &p.Rating, &p.PriceCents, &p.Neighborhood, &p.CreatedAt, &p.Starred); err != nil {
			return nil, nil, err
		}
		r, err := domain.NewReport(p)
		if err != nil {
			return nil, nil, err
		}
		if dishID != nil {
			byDish[*dishID] = append(byDish[*dishID], r)
		} else {
			byPlace[placeID] = append(byPlace[placeID], r)
		}
	}
	return byDish, byPlace, rows.Err()
}

func readListDishes(ctx context.Context, q db.Querier) (byDish, byList map[string][]string, err error) {
	rows, err := q.Query(ctx, `SELECT list_id, dish_id FROM list_dishes ORDER BY list_id, position, dish_id`)
	if err != nil {
		return nil, nil, err
	}
	defer rows.Close()
	byDish, byList = map[string][]string{}, map[string][]string{}
	for rows.Next() {
		var listID, dishID string
		if err := rows.Scan(&listID, &dishID); err != nil {
			return nil, nil, err
		}
		byDish[dishID] = append(byDish[dishID], listID)
		byList[listID] = append(byList[listID], dishID)
	}
	return byDish, byList, rows.Err()
}

func readDishes(ctx context.Context, q db.Querier, reports map[string][]domain.Report, lists map[string][]string) ([]domain.Dish, error) {
	rows, err := q.Query(ctx, `SELECT id, place_id, name, signature, price_approx, portion, tags FROM dishes ORDER BY created_by IS NOT NULL, position, created_at, id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []domain.Dish
	for rows.Next() {
		var p domain.DishProps
		if err := rows.Scan(&p.ID, &p.PlaceID, &p.Name, &p.Signature, &p.PriceApprox, &p.Portion, &p.Tags); err != nil {
			return nil, err
		}
		p.Reports, p.ListIDs = reports[p.ID], lists[p.ID]
		dish, err := domain.NewDish(p)
		if err != nil {
			return nil, err
		}
		out = append(out, dish)
	}
	return out, rows.Err()
}

func readLists(ctx context.Context, q db.Querier, dishes map[string][]string) ([]domain.DishList, error) {
	rows, err := q.Query(ctx, `SELECT id, name, description FROM lists ORDER BY name`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []domain.DishList
	for rows.Next() {
		var id, name string
		var description *string
		if err := rows.Scan(&id, &name, &description); err != nil {
			return nil, err
		}
		l, err := domain.NewDishList(id, name, description, dishes[id])
		if err != nil {
			return nil, err
		}
		out = append(out, l)
	}
	return out, rows.Err()
}
