package domain

import "slices"

// DishProps são os dados para criar um prato.
type DishProps struct {
	ID          string
	Name        string
	PlaceID     string
	Signature   bool
	PriceApprox *string
	Portion     *string
	Tags        []string
	ListIDs     []string
	Reports     []Report
}

// Dish é um prato, sempre de um lugar, com os relatos dele.
type Dish struct {
	id          string
	name        string
	placeID     string
	signature   bool
	priceApprox *string
	portion     *string
	tags        []string
	listIDs     []string
	reports     []Report
}

// NewDish cria um prato válido.
func NewDish(p DishProps) (Dish, error) {
	var err error
	d := Dish{
		signature:   p.Signature,
		priceApprox: optionalText(p.PriceApprox),
		portion:     optionalText(p.Portion),
		tags:        cleanList(p.Tags),
		listIDs:     cleanList(p.ListIDs),
		reports:     slices.Clone(p.Reports),
	}
	if d.id, err = requiredText(p.ID, "id do prato"); err != nil {
		return Dish{}, err
	}
	if d.name, err = requiredText(p.Name, "nome do prato"); err != nil {
		return Dish{}, err
	}
	if d.placeID, err = requiredText(p.PlaceID, "lugar do prato"); err != nil {
		return Dish{}, err
	}
	return d, nil
}

func (d Dish) ID() string           { return d.id }
func (d Dish) Name() string         { return d.name }
func (d Dish) PlaceID() string      { return d.placeID }
func (d Dish) Signature() bool      { return d.signature }
func (d Dish) PriceApprox() *string { return d.priceApprox }
func (d Dish) Portion() *string     { return d.portion }
func (d Dish) Tags() []string       { return slices.Clone(d.tags) }
func (d Dish) ListIDs() []string    { return slices.Clone(d.listIDs) }
func (d Dish) Reports() []Report    { return slices.Clone(d.reports) }

// TopReport é o relato que aparece no card: o com mais estrelas (o primeiro, no empate).
func (d Dish) TopReport() (Report, bool) {
	if len(d.reports) == 0 {
		return Report{}, false
	}
	best := d.reports[0]
	for _, r := range d.reports[1:] {
		if r.stars > best.stars {
			best = r
		}
	}
	return best, true
}
