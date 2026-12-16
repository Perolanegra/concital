// Package httpapi é a interface HTTP do catálogo: rotas, handlers e DTOs. Os DTOs têm a mesma forma do
// app (src/app/catalog/infrastructure/catalog.dto.ts): JSON em camelCase.
package httpapi

import (
	"time"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
)

// ReportDTO é um relato.
type ReportDTO struct {
	ID     string `json:"id"`
	Text   string `json:"text"`
	Author string `json:"author"`
	Stars  int    `json:"stars"`
	// Starred: quem pediu já deu estrela neste relato.
	Starred bool `json:"starred"`
	Rating  *int `json:"rating"`
	// Neighborhood: onde foi a experiência.
	Neighborhood *string    `json:"neighborhood"`
	CreatedAt    *time.Time `json:"createdAt"`
}

// PlaceDTO é um lugar.
type PlaceDTO struct {
	ID           string   `json:"id"`
	Name         string   `json:"name"`
	Aliases      []string `json:"aliases"`
	Neighborhood *string  `json:"neighborhood"`
	Address      *string  `json:"address"`
	Payment      *string  `json:"payment"`
	GoodToKnow   *string  `json:"goodToKnow"`
	// Reports: os relatos só do lugar, sem prato.
	Reports []ReportDTO `json:"reports"`
}

// DishDTO é um prato.
type DishDTO struct {
	ID          string      `json:"id"`
	Name        string      `json:"name"`
	PlaceID     string      `json:"placeId"`
	Signature   bool        `json:"signature"`
	PriceApprox *string     `json:"priceApprox"`
	Portion     *string     `json:"portion"`
	Tags        []string    `json:"tags"`
	ListIDs     []string    `json:"listIds"`
	Reports     []ReportDTO `json:"reports"`
}

// DishListDTO é uma lista.
type DishListDTO struct {
	ID          string   `json:"id"`
	Name        string   `json:"name"`
	Description *string  `json:"description"`
	DishIDs     []string `json:"dishIds"`
}

// CatalogDTO é o catálogo inteiro.
type CatalogDTO struct {
	City   string        `json:"city"`
	Places []PlaceDTO    `json:"places"`
	Dishes []DishDTO     `json:"dishes"`
	Lists  []DishListDTO `json:"lists"`
}

// ToDTO converte o domínio para a resposta. Listas vazias saem como [], nunca null.
func ToDTO(c domain.Catalog) CatalogDTO {
	out := CatalogDTO{City: c.City(), Places: []PlaceDTO{}, Dishes: []DishDTO{}, Lists: []DishListDTO{}}
	for _, p := range c.Places() {
		out.Places = append(out.Places, PlaceDTO{ID: p.ID(), Name: p.Name(), Aliases: nonNil(p.Aliases()), Neighborhood: p.Neighborhood(),
			Address: p.Address(), Payment: p.Payment(), GoodToKnow: p.GoodToKnow(), Reports: reportsToDTO(p.Reports())})
	}
	for _, d := range c.Dishes() {
		out.Dishes = append(out.Dishes, DishDTO{ID: d.ID(), Name: d.Name(), PlaceID: d.PlaceID(), Signature: d.Signature(),
			PriceApprox: d.PriceApprox(), Portion: d.Portion(), Tags: nonNil(d.Tags()), ListIDs: nonNil(d.ListIDs()), Reports: reportsToDTO(d.Reports())})
	}
	for _, l := range c.Lists() {
		out.Lists = append(out.Lists, DishListDTO{ID: l.ID(), Name: l.Name(), Description: l.Description(), DishIDs: nonNil(l.DishIDs())})
	}
	return out
}

// FromDTO converte o JSON (semente) em domínio: cada entidade passa pela factory dela.
func FromDTO(dto CatalogDTO) (domain.Catalog, error) {
	places := make([]domain.Place, 0, len(dto.Places))
	for _, p := range dto.Places {
		place, err := domain.NewPlace(domain.PlaceProps{ID: p.ID, Name: p.Name, Aliases: p.Aliases, Neighborhood: p.Neighborhood,
			Address: p.Address, Payment: p.Payment, GoodToKnow: p.GoodToKnow})
		if err != nil {
			return domain.Catalog{}, err
		}
		places = append(places, place)
	}
	dishes := make([]domain.Dish, 0, len(dto.Dishes))
	for _, d := range dto.Dishes {
		reports := make([]domain.Report, 0, len(d.Reports))
		for _, r := range d.Reports {
			report, err := domain.NewReport(domain.ReportProps{ID: r.ID, Text: r.Text, Author: r.Author, Stars: r.Stars, Rating: r.Rating, Neighborhood: r.Neighborhood})
			if err != nil {
				return domain.Catalog{}, err
			}
			reports = append(reports, report)
		}
		dish, err := domain.NewDish(domain.DishProps{ID: d.ID, Name: d.Name, PlaceID: d.PlaceID, Signature: d.Signature,
			PriceApprox: d.PriceApprox, Portion: d.Portion, Tags: d.Tags, ListIDs: d.ListIDs, Reports: reports})
		if err != nil {
			return domain.Catalog{}, err
		}
		dishes = append(dishes, dish)
	}
	lists := make([]domain.DishList, 0, len(dto.Lists))
	for _, l := range dto.Lists {
		list, err := domain.NewDishList(l.ID, l.Name, l.Description, l.DishIDs)
		if err != nil {
			return domain.Catalog{}, err
		}
		lists = append(lists, list)
	}
	return domain.NewCatalog(dto.City, places, dishes, lists)
}

func reportsToDTO(reports []domain.Report) []ReportDTO {
	out := make([]ReportDTO, 0, len(reports))
	for _, r := range reports {
		out = append(out, ReportDTO{ID: r.ID(), Text: r.Text(), Author: r.Author(), Stars: r.Stars(), Starred: r.Starred(),
			Rating: r.Rating(), Neighborhood: r.Neighborhood(), CreatedAt: r.CreatedAt()})
	}
	return out
}

func nonNil(s []string) []string {
	if s == nil {
		return []string{}
	}
	return s
}
