package domain

import (
	"context"
	"fmt"
	"slices"
)

// DishList é uma lista curada de pratos (ex.: Subestimados).
type DishList struct {
	id          string
	name        string
	description *string
	dishIDs     []string
}

// NewDishList cria uma lista válida.
func NewDishList(id, name string, description *string, dishIDs []string) (DishList, error) {
	var err error
	l := DishList{description: optionalText(description), dishIDs: cleanList(dishIDs)}
	if l.id, err = requiredText(id, "id da lista"); err != nil {
		return DishList{}, err
	}
	if l.name, err = requiredText(name, "nome da lista"); err != nil {
		return DishList{}, err
	}
	return l, nil
}

func (l DishList) ID() string           { return l.id }
func (l DishList) Name() string         { return l.name }
func (l DishList) Description() *string { return l.description }
func (l DishList) DishIDs() []string    { return slices.Clone(l.dishIDs) }

// Catalog é o catálogo de uma cidade: todo prato aponta para um lugar que existe.
type Catalog struct {
	city   string
	places []Place
	dishes []Dish
	lists  []DishList
}

// NewCatalog cria o catálogo e recusa prato de lugar inexistente (nada inventado).
func NewCatalog(city string, places []Place, dishes []Dish, lists []DishList) (Catalog, error) {
	name, err := requiredText(city, "cidade")
	if err != nil {
		return Catalog{}, err
	}
	known := make(map[string]bool, len(places))
	for _, p := range places {
		known[p.id] = true
	}
	for _, d := range dishes {
		if !known[d.placeID] {
			return Catalog{}, fmt.Errorf("%w: %s (lugar %s)", ErrUnknownPlace, d.id, d.placeID)
		}
	}
	return Catalog{city: name, places: slices.Clone(places), dishes: slices.Clone(dishes), lists: slices.Clone(lists)}, nil
}

func (c Catalog) City() string      { return c.city }
func (c Catalog) Places() []Place   { return slices.Clone(c.places) }
func (c Catalog) Dishes() []Dish    { return slices.Clone(c.dishes) }
func (c Catalog) Lists() []DishList { return slices.Clone(c.lists) }

// Repository é a porta de leitura do catálogo; quem implementa é a infraestrutura (postgres).
type Repository interface {
	Catalog(ctx context.Context) (Catalog, error)
}
