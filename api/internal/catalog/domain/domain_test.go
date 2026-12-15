package domain_test

import (
	"errors"
	"testing"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
)

func ptr(s string) *string { return &s }

func mustReport(t *testing.T, id string, stars int) domain.Report {
	t.Helper()
	r, err := domain.NewReport(id, "texto "+id, "Ana", stars)
	if err != nil {
		t.Fatal(err)
	}
	return r
}

func TestFactoriesNormalizeAndValidate(t *testing.T) {
	p, err := domain.NewPlace(domain.PlaceProps{ID: "piaui", Name: " Piauí ", Aliases: []string{" ", "Bar do Piauí"}, Neighborhood: ptr("  ")})
	if err != nil {
		t.Fatal(err)
	}
	if p.Name() != "Piauí" || p.Neighborhood() != nil || len(p.Aliases()) != 1 {
		t.Fatalf("lugar não normalizado: %q %v %v", p.Name(), p.Neighborhood(), p.Aliases())
	}
	if _, err := domain.NewDish(domain.DishProps{ID: "x", Name: "  ", PlaceID: "piaui"}); !errors.Is(err, domain.ErrInvalid) {
		t.Fatalf("prato sem nome deveria ser inválido, veio %v", err)
	}
	if _, err := domain.NewReport("r", "ok", "Ana", -1); !errors.Is(err, domain.ErrInvalid) {
		t.Fatalf("estrela negativa deveria ser inválida, veio %v", err)
	}
}

func TestTopReportPicksMostStarsFirstOnTie(t *testing.T) {
	a, b, c := mustReport(t, "a", 2), mustReport(t, "b", 2), mustReport(t, "c", 1)
	d, _ := domain.NewDish(domain.DishProps{ID: "d", Name: "Lambreta", PlaceID: "piaui", Reports: []domain.Report{c, a, b}})
	if top, ok := d.TopReport(); !ok || top.ID() != "a" {
		t.Fatalf("esperava o relato a, veio %v %v", top.ID(), ok)
	}
	empty, _ := domain.NewDish(domain.DishProps{ID: "e", Name: "Moela", PlaceID: "piaui"})
	if _, ok := empty.TopReport(); ok {
		t.Fatal("prato sem relato não tem relato no topo")
	}
}

func TestCatalogRejectsDishOfUnknownPlace(t *testing.T) {
	p, _ := domain.NewPlace(domain.PlaceProps{ID: "piaui", Name: "Piauí"})
	ghost, _ := domain.NewDish(domain.DishProps{ID: "g", Name: "Fantasma", PlaceID: "nenhum"})
	if _, err := domain.NewCatalog("Salvador", []domain.Place{p}, []domain.Dish{ghost}, nil); !errors.Is(err, domain.ErrUnknownPlace) {
		t.Fatalf("esperava ErrUnknownPlace, veio %v", err)
	}
}
