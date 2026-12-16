// Package domain tem as regras de um relato da comunidade, que pode criar o lugar e o prato de que fala.
package domain

import (
	"crypto/rand"
	"fmt"
	"strings"
	"unicode"
	"unicode/utf8"

	"golang.org/x/text/unicode/norm"

	"github.com/Perolanegra/concital/api/internal/platform/apperr"
)

const (
	maxName  = 80
	maxText  = 1000
	maxPrice = 1_000_000 // R$ 10 mil: acima disso é erro de digitação
)

// Ref aponta para um cadastro que existe (ID) ou descreve um novo (Name).
type Ref struct {
	ID   string
	Name string
}

// IsNew diz se o cadastro ainda não existe.
func (r Ref) IsNew() bool { return r.ID == "" }

func newRef(id, name, field string) (Ref, error) {
	if id != "" {
		return Ref{ID: id}, nil
	}
	name = strings.Join(strings.Fields(name), " ")
	if name == "" || utf8.RuneCountInString(name) > maxName {
		return Ref{}, invalid("%s deve ter de 1 a %d letras", field, maxName)
	}
	return Ref{Name: name}, nil
}

// Kind é o tipo da experiência contada.
type Kind string

// Os tipos de experiência. Só a gastronômica tem prato, e sempre tem.
const (
	KindFood    Kind = "food"
	KindService Kind = "service"
	KindCustom  Kind = "custom"
)

// DraftProps é o que a pessoa preencheu.
type DraftProps struct {
	PlaceID   string
	PlaceName string
	// Neighborhood: onde foi a experiência; vazio se a pessoa não disse.
	Neighborhood string
	Kind         Kind
	// DishID ou DishName: só na experiência gastronômica.
	DishID     string
	DishName   string
	Text       string
	Rating     int
	PriceCents *int
}

// Draft é um relato válido, pronto para publicar.
type Draft struct {
	place        Ref
	neighborhood *string
	kind         Kind
	dish         *Ref
	text         string
	rating       int
	priceCents   *int
}

// NewDraft confere as regras do relato.
func NewDraft(p DraftProps) (Draft, error) {
	place, err := newRef(p.PlaceID, p.PlaceName, "o nome do lugar")
	if err != nil {
		return Draft{}, err
	}
	d := Draft{place: place, kind: p.Kind, rating: p.Rating, priceCents: p.PriceCents, text: strings.TrimSpace(p.Text)}
	if n := strings.TrimSpace(p.Neighborhood); n != "" {
		if utf8.RuneCountInString(n) > maxName {
			return Draft{}, invalid("o bairro deve ter até %d letras", maxName)
		}
		d.neighborhood = &n
	}
	if p.DishID != "" || strings.TrimSpace(p.DishName) != "" {
		dish, err := newRef(p.DishID, p.DishName, "o nome do prato")
		if err != nil {
			return Draft{}, err
		}
		d.dish = &dish
	}
	switch {
	case d.kind != KindFood && d.kind != KindService && d.kind != KindCustom:
		return Draft{}, invalid("escolha o tipo da experiência")
	case (d.kind == KindFood) != (d.dish != nil):
		return Draft{}, invalid("a experiência gastronômica, e só ela, é de um prato")
	case d.text == "" || utf8.RuneCountInString(d.text) > maxText:
		return Draft{}, invalid("o relato deve ter de 1 a %d letras", maxText)
	case d.rating < 1 || d.rating > 5:
		return Draft{}, invalid("a nota vai de 1 a 5")
	case d.priceCents != nil && d.dish == nil:
		return Draft{}, invalid("o preço é de um prato")
	case d.priceCents != nil && (*d.priceCents < 1 || *d.priceCents > maxPrice):
		return Draft{}, invalid("preço fora do razoável")
	}
	return d, nil
}

func (d Draft) Place() Ref            { return d.place }
func (d Draft) Neighborhood() *string { return d.neighborhood }
func (d Draft) Kind() Kind            { return d.kind }
func (d Draft) Dish() *Ref            { return d.dish }
func (d Draft) Text() string          { return d.text }
func (d Draft) Rating() int           { return d.rating }
func (d Draft) PriceCents() *int      { return d.priceCents }

// Match é um cadastro parecido com o que a pessoa quer criar.
type Match struct {
	ID           string
	Name         string
	Neighborhood *string
}

// SimilarError pede confirmação: pode ser que o lugar ou o prato já exista com outro jeito de escrever.
type SimilarError struct {
	Places []Match
	Dishes []Match
}

func (e *SimilarError) Error() string { return "há cadastros parecidos" }

// NewID cria um id legível a partir do nome ("Boteco do França" → boteco-do-franca-k3x9q2). O final evita colisão.
func NewID(name string) string {
	var b strings.Builder
	dash := false
	for _, r := range norm.NFD.String(strings.ToLower(name)) {
		switch {
		case unicode.Is(unicode.Mn, r): // acento
		case r < utf8.RuneSelf && (unicode.IsLetter(r) || unicode.IsDigit(r)):
			if dash && b.Len() > 0 {
				b.WriteByte('-')
			}
			dash = false
			b.WriteRune(r)
		default:
			dash = true
		}
	}
	suffix := strings.ToLower(rand.Text()[:6])
	if b.Len() == 0 {
		return suffix
	}
	return b.String() + "-" + suffix
}

func invalid(format string, args ...any) error {
	return fmt.Errorf("%w: %s", apperr.ErrInvalid, fmt.Sprintf(format, args...))
}
