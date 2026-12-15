package domain

import "slices"

// PlaceProps são os dados para criar um lugar.
type PlaceProps struct {
	ID           string
	Name         string
	Aliases      []string
	Neighborhood *string
	Address      *string
	Payment      *string
	GoodToKnow   *string
	// Reports: os relatos só do lugar, sem prato.
	Reports []Report
}

// Place é um lugar de Salvador. O que ainda não se sabe fica nil.
type Place struct {
	id           string
	name         string
	aliases      []string
	neighborhood *string
	address      *string
	payment      *string
	goodToKnow   *string
	reports      []Report
}

// NewPlace cria um lugar válido.
func NewPlace(p PlaceProps) (Place, error) {
	id, err := requiredText(p.ID, "id do lugar")
	if err != nil {
		return Place{}, err
	}
	name, err := requiredText(p.Name, "nome do lugar")
	if err != nil {
		return Place{}, err
	}
	return Place{
		id:           id,
		name:         name,
		aliases:      cleanList(p.Aliases),
		neighborhood: optionalText(p.Neighborhood),
		address:      optionalText(p.Address),
		payment:      optionalText(p.Payment),
		goodToKnow:   optionalText(p.GoodToKnow),
		reports:      slices.Clone(p.Reports),
	}, nil
}

func (p Place) ID() string            { return p.id }
func (p Place) Name() string          { return p.name }
func (p Place) Aliases() []string     { return slices.Clone(p.aliases) }
func (p Place) Neighborhood() *string { return p.neighborhood }
func (p Place) Address() *string      { return p.address }
func (p Place) Payment() *string      { return p.payment }
func (p Place) Reports() []Report     { return slices.Clone(p.reports) }

// GoodToKnow é o que pode estragar a ida (ex.: só Pix e dinheiro): aparece no card.
func (p Place) GoodToKnow() *string { return p.goodToKnow }
