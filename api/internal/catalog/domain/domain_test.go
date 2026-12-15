package domain_test

import (
	"errors"
	"testing"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
)

func ptr(s string) *string { return &s }

func mustReport(t *testing.T, id string, stars int) domain.Report {
	t.Helper()
	r, err := domain.NewReport(domain.ReportProps{ID: id, Text: "texto " + id, Author: "Ana", Stars: stars})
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
	if _, err := domain.NewReport(domain.ReportProps{ID: "r", Text: "ok", Author: "Ana", Stars: -1}); !errors.Is(err, domain.ErrInvalid) {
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

func TestPriceComesFromTheOriginalReport(t *testing.T) {
	priced := func(id string, cents *int) domain.Report {
		r, err := domain.NewReport(domain.ReportProps{ID: id, Text: "ok", Author: "Ana", PriceCents: cents})
		if err != nil {
			t.Fatal(err)
		}
		return r
	}
	first, later := 5990, 8000
	d, _ := domain.NewDish(domain.DishProps{ID: "d", Name: "Moqueca", PlaceID: "piaui",
		Reports: []domain.Report{priced("a", nil), priced("b", &first), priced("c", &later)}})
	if p := d.PriceApprox(); p == nil || *p != "R$ 59,90" {
		t.Fatalf("esperava o preço do relato original, veio %v", p)
	}
	known, _ := domain.NewDish(domain.DishProps{ID: "e", Name: "Feijoada", PlaceID: "piaui", PriceApprox: ptr("uns R$ 60"), Reports: []domain.Report{priced("d", &later)}})
	if p := known.PriceApprox(); *p != "uns R$ 60" {
		t.Fatalf("o preço do cadastro vale mais, veio %s", *p)
	}
}
