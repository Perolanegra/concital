// Package domain é o coração do contexto catalog: entidades, regras e a porta do repositório.
// Não depende de banco, HTTP nem framework.
package domain

import (
	"fmt"
	"strings"

	"github.com/Perolanegra/concital/api/internal/platform/apperr"
)

// ErrInvalid marca toda violação de regra do domínio (dado inválido ao criar uma entidade).
var ErrInvalid = apperr.ErrInvalid

// ErrUnknownPlace: prato de um lugar que não existe no catálogo (nada inventado).
var ErrUnknownPlace = fmt.Errorf("%w: prato de lugar inexistente", ErrInvalid)

func invalid(format string, args ...any) error {
	return fmt.Errorf("%w: %s", ErrInvalid, fmt.Sprintf(format, args...))
}

// requiredText: texto sem espaços nas pontas e não vazio.
func requiredText(value, field string) (string, error) {
	text := strings.TrimSpace(value)
	if text == "" {
		return "", invalid("%s é obrigatório", field)
	}
	return text, nil
}

// optionalText: texto vazio vira nil (o que ainda não se sabe fica sem informação).
func optionalText(value *string) *string {
	if value == nil {
		return nil
	}
	text := strings.TrimSpace(*value)
	if text == "" {
		return nil
	}
	return &text
}

func cleanList(values []string) []string {
	out := make([]string, 0, len(values))
	for _, v := range values {
		if t := strings.TrimSpace(v); t != "" {
			out = append(out, t)
		}
	}
	return out
}
