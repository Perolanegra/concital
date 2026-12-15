package domain

// Report é o relato de alguém sobre um prato.
type Report struct {
	id     string
	text   string
	author string
	stars  int
}

// NewReport cria um relato válido.
func NewReport(id, text, author string, stars int) (Report, error) {
	var err error
	r := Report{stars: stars}
	if r.id, err = requiredText(id, "id do relato"); err != nil {
		return Report{}, err
	}
	if r.text, err = requiredText(text, "texto do relato"); err != nil {
		return Report{}, err
	}
	if r.author, err = requiredText(author, "autor do relato"); err != nil {
		return Report{}, err
	}
	if stars < 0 {
		return Report{}, invalid("estrelas inválidas no relato %s", r.id)
	}
	return r, nil
}

func (r Report) ID() string     { return r.id }
func (r Report) Text() string   { return r.text }
func (r Report) Author() string { return r.author }
func (r Report) Stars() int     { return r.stars }
