// Package app tem os casos de uso da comunidade: publicar um relato e dar estrela.
package app

import (
	"context"

	"github.com/Perolanegra/concital/api/internal/community/domain"
)

// Reports é a porta do banco (o postgres a implementa). Tudo é gravado em nome de quem está na requisição.
type Reports interface {
	SimilarPlaces(ctx context.Context, name string) ([]domain.Match, error)
	SimilarDishes(ctx context.Context, placeID, name string) ([]domain.Match, error)
	// FindPlace e FindDish falham com ErrNotFound se o cadastro não existe ou está oculto.
	FindPlace(ctx context.Context, id string) error
	FindDish(ctx context.Context, placeID, id string) error
	CreatePlace(ctx context.Context, userID, id, name string, neighborhood *string) error
	CreateDish(ctx context.Context, userID, id, placeID, name string) error
	CreateReport(ctx context.Context, userID, id, placeID string, dishID *string, draft domain.Draft) error
	// SetStar dá ou tira a estrela. Repetir não muda nada.
	SetStar(ctx context.Context, userID, reportID string, on bool) error
}

// Published diz onde o relato ficou.
type Published struct {
	ReportID string
	PlaceID  string
	DishID   *string
}

// Service são os casos de uso.
type Service struct {
	reports Reports
}

// NewService recebe a porta por construtor.
func NewService(reports Reports) *Service { return &Service{reports: reports} }

// Publish grava o relato e, se for o primeiro, cria o lugar e o prato. Antes de criar, devolve um SimilarError com os
// parecidos, a não ser que a pessoa já tenha confirmado que é outro.
func (s *Service) Publish(ctx context.Context, userID string, draft domain.Draft, confirmed bool) (Published, error) {
	placeID, err := s.place(ctx, userID, draft, confirmed)
	if err != nil {
		return Published{}, err
	}
	dishID, err := s.dish(ctx, userID, placeID, draft, confirmed)
	if err != nil {
		return Published{}, err
	}
	out := Published{ReportID: domain.NewID("relato"), PlaceID: placeID, DishID: dishID}
	return out, s.reports.CreateReport(ctx, userID, out.ReportID, placeID, dishID, draft)
}

// SetStar dá ou tira a estrela de um relato.
func (s *Service) SetStar(ctx context.Context, userID, reportID string, on bool) error {
	return s.reports.SetStar(ctx, userID, reportID, on)
}

func (s *Service) place(ctx context.Context, userID string, draft domain.Draft, confirmed bool) (string, error) {
	ref := draft.Place()
	if !ref.IsNew() {
		return ref.ID, s.reports.FindPlace(ctx, ref.ID)
	}
	if !confirmed {
		similar, err := s.reports.SimilarPlaces(ctx, ref.Name)
		if err != nil {
			return "", err
		}
		if len(similar) > 0 {
			return "", &domain.SimilarError{Places: similar}
		}
	}
	id := domain.NewID(ref.Name)
	// O lugar novo nasce com o bairro do primeiro relato.
	return id, s.reports.CreatePlace(ctx, userID, id, ref.Name, draft.Neighborhood())
}

func (s *Service) dish(ctx context.Context, userID, placeID string, draft domain.Draft, confirmed bool) (*string, error) {
	ref := draft.Dish()
	if ref == nil {
		return nil, nil
	}
	if !ref.IsNew() {
		return &ref.ID, s.reports.FindDish(ctx, placeID, ref.ID)
	}
	if !confirmed {
		similar, err := s.reports.SimilarDishes(ctx, placeID, ref.Name)
		if err != nil {
			return nil, err
		}
		if len(similar) > 0 {
			return nil, &domain.SimilarError{Dishes: similar}
		}
	}
	id := domain.NewID(ref.Name)
	return &id, s.reports.CreateDish(ctx, userID, id, placeID, ref.Name)
}
