// Package app tem os casos de uso do catálogo: orquestram o domínio e a porta do repositório.
package app

import (
	"context"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
)

// Service é o caso de uso de leitura do catálogo.
type Service struct {
	repo domain.Repository
}

// NewService recebe a porta por construtor.
func NewService(repo domain.Repository) *Service { return &Service{repo: repo} }

// Catalog devolve o catálogo da cidade.
func (s *Service) Catalog(ctx context.Context) (domain.Catalog, error) {
	return s.repo.Catalog(ctx)
}
