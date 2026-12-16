// Package postgres grava os relatos da comunidade em SQL, dentro da transação da requisição.
package postgres

import (
	"context"
	"fmt"

	"github.com/Perolanegra/concital/api/internal/community/app"
	"github.com/Perolanegra/concital/api/internal/community/domain"
	"github.com/Perolanegra/concital/api/internal/platform/apperr"
	"github.com/Perolanegra/concital/api/internal/platform/db"
)

// Reports implementa app.Reports.
type Reports struct{}

// NewReports cria o repositório.
func NewReports() *Reports { return &Reports{} }

var _ app.Reports = (*Reports)(nil)

// Os nomes são comparados sem acento nem maiúscula. O word_similarity reconhece um nome dentro do outro ("Piauí" e "Bar
// do Piauí"); a partir de 0,55 vale perguntar. São poucos cadastros: ainda não precisa de índice.
const (
	similarPlaces = `SELECT p.id, p.name, p.neighborhood FROM places p
		CROSS JOIN LATERAL (SELECT max(greatest(word_similarity(plain_name($1), plain_name(n)), word_similarity(plain_name(n), plain_name($1)))) AS score
			FROM unnest(p.aliases || p.name) n) s
		WHERE s.score >= 0.55 ORDER BY s.score DESC, p.name LIMIT 5`
	similarDishes = `SELECT d.id, d.name, NULL::text FROM dishes d
		CROSS JOIN LATERAL (SELECT greatest(word_similarity(plain_name($1), plain_name(d.name)), word_similarity(plain_name(d.name), plain_name($1))) AS score) s
		WHERE d.place_id = $2 AND s.score >= 0.55 ORDER BY s.score DESC, d.name LIMIT 5`
)

// SimilarPlaces procura no nome e nos apelidos.
func (Reports) SimilarPlaces(ctx context.Context, name string) ([]domain.Match, error) {
	return matches(ctx, similarPlaces, name)
}

// SimilarDishes procura entre os pratos do lugar.
func (Reports) SimilarDishes(ctx context.Context, placeID, name string) ([]domain.Match, error) {
	return matches(ctx, similarDishes, name, placeID)
}

func matches(ctx context.Context, sql string, args ...any) ([]domain.Match, error) {
	q, err := db.From(ctx)
	if err != nil {
		return nil, err
	}
	rows, err := q.Query(ctx, sql, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []domain.Match
	for rows.Next() {
		var m domain.Match
		if err := rows.Scan(&m.ID, &m.Name, &m.Neighborhood); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

// FindPlace confere que o lugar existe.
func (Reports) FindPlace(ctx context.Context, id string) error {
	return exists(ctx, "lugar", "SELECT EXISTS (SELECT FROM places WHERE id = $1)", id)
}

// FindDish confere que o prato existe naquele lugar.
func (Reports) FindDish(ctx context.Context, placeID, id string) error {
	return exists(ctx, "prato", "SELECT EXISTS (SELECT FROM dishes WHERE id = $1 AND place_id = $2)", id, placeID)
}

func exists(ctx context.Context, what, sql string, args ...any) error {
	q, err := db.From(ctx)
	if err != nil {
		return err
	}
	var found bool
	if err := q.QueryRow(ctx, sql, args...).Scan(&found); err != nil {
		return err
	}
	if !found {
		return fmt.Errorf("%w: %s", apperr.ErrNotFound, what)
	}
	return nil
}

// CreatePlace cria o lugar do primeiro relato dele.
func (Reports) CreatePlace(ctx context.Context, userID, id, name string, neighborhood *string) error {
	return exec(ctx, "INSERT INTO places (id, name, neighborhood, created_by) VALUES ($1, $2, $3, $4)", id, name, neighborhood, userID)
}

// CreateDish cria o prato do primeiro relato dele.
func (Reports) CreateDish(ctx context.Context, userID, id, placeID, name string) error {
	return exec(ctx, "INSERT INTO dishes (id, place_id, name, created_by) VALUES ($1, $2, $3, $4)", id, placeID, name, userID)
}

// CreateReport grava o relato com o nome atual de quem escreveu.
func (Reports) CreateReport(ctx context.Context, userID, id, placeID string, dishID *string, d domain.Draft) error {
	return exec(ctx, `INSERT INTO reports (id, place_id, dish_id, user_id, author_name, body, rating, price_cents, neighborhood, kind)
		SELECT $1, $2, $3, u.id, u.display_name, $5, $6, $7, $8, $9 FROM users u WHERE u.id = $4`,
		id, placeID, dishID, userID, d.Text(), d.Rating(), d.PriceCents(), d.Neighborhood(), d.Kind())
}

// SetStar grava ou apaga a estrela; o gatilho do banco atualiza o total.
func (Reports) SetStar(ctx context.Context, userID, reportID string, on bool) error {
	if err := exists(ctx, "relato", "SELECT EXISTS (SELECT FROM reports WHERE id = $1)", reportID); err != nil {
		return err
	}
	if on {
		return exec(ctx, "INSERT INTO report_stars (report_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING", reportID, userID)
	}
	return exec(ctx, "DELETE FROM report_stars WHERE report_id = $1 AND user_id = $2", reportID, userID)
}

func exec(ctx context.Context, sql string, args ...any) error {
	q, err := db.From(ctx)
	if err != nil {
		return err
	}
	_, err = q.Exec(ctx, sql, args...)
	return err
}
