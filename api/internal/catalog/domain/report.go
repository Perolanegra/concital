package domain

import "time"

// ReportProps são os dados para criar um relato.
type ReportProps struct {
	ID     string
	Text   string
	Author string
	// Stars: quantas pessoas deram estrela ao relato.
	Stars int
	// Starred: quem está vendo já deu estrela.
	Starred bool
	// Rating: a nota de 1 a 5 de quem escreveu; nil nos relatos da semente.
	Rating *int
	// PriceCents: quanto a pessoa pagou no prato.
	PriceCents *int
	// Neighborhood: onde foi a experiência; nil se quem escreveu não disse.
	Neighborhood *string
	// CreatedAt: nil nos relatos da semente, que não têm data.
	CreatedAt *time.Time
}

// Report é o relato de alguém sobre um lugar e, quase sempre, um prato dele.
type Report struct {
	props ReportProps
}

// NewReport cria um relato válido.
func NewReport(p ReportProps) (Report, error) {
	var err error
	if p.ID, err = requiredText(p.ID, "id do relato"); err != nil {
		return Report{}, err
	}
	if p.Text, err = requiredText(p.Text, "texto do relato"); err != nil {
		return Report{}, err
	}
	if p.Author, err = requiredText(p.Author, "autor do relato"); err != nil {
		return Report{}, err
	}
	if p.Stars < 0 {
		return Report{}, invalid("estrelas inválidas no relato %s", p.ID)
	}
	if p.Rating != nil && (*p.Rating < 1 || *p.Rating > 5) {
		return Report{}, invalid("nota fora de 1 a 5 no relato %s", p.ID)
	}
	p.Neighborhood = optionalText(p.Neighborhood)
	return Report{props: p}, nil
}

func (r Report) ID() string            { return r.props.ID }
func (r Report) Text() string          { return r.props.Text }
func (r Report) Author() string        { return r.props.Author }
func (r Report) Stars() int            { return r.props.Stars }
func (r Report) Starred() bool         { return r.props.Starred }
func (r Report) Rating() *int          { return r.props.Rating }
func (r Report) PriceCents() *int      { return r.props.PriceCents }
func (r Report) Neighborhood() *string { return r.props.Neighborhood }
func (r Report) CreatedAt() *time.Time { return r.props.CreatedAt }
