// Package domain tem as regras da conta: quem entra e com que dados.
package domain

import (
	"fmt"
	"net/mail"
	"strings"
	"unicode/utf8"

	"github.com/Perolanegra/concital/api/internal/platform/apperr"
)

const (
	minPassword = 8
	maxPassword = 128 // o argon2id não tem limite, mas o servidor precisa de um
	maxName     = 60
)

var (
	// ErrBadLogin não diz se o errado foi o e-mail ou a senha.
	ErrBadLogin = fmt.Errorf("%w: e-mail ou senha não conferem", apperr.ErrUnauthorized)
	// ErrBadRefresh: o refresh token não existe, já foi usado ou venceu.
	ErrBadRefresh = fmt.Errorf("%w: sessão vencida", apperr.ErrUnauthorized)
	// ErrEmailTaken: já há conta com esse e-mail.
	ErrEmailTaken = fmt.Errorf("%w: conta com esse e-mail", apperr.ErrConflict)
)

// User é a pessoa logada, como o app a mostra.
type User struct {
	id   string
	name string
}

// NewUser cria a pessoa; o nome é o que aparece nos relatos.
func NewUser(id, name string) (User, error) {
	name = strings.TrimSpace(name)
	if id == "" || name == "" || utf8.RuneCountInString(name) > maxName {
		return User{}, fmt.Errorf("%w: o nome deve ter de 1 a %d letras", apperr.ErrInvalid, maxName)
	}
	return User{id: id, name: name}, nil
}

func (u User) ID() string   { return u.id }
func (u User) Name() string { return u.name }

// NewEmail normaliza e valida o endereço.
func NewEmail(value string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(value))
	if a, err := mail.ParseAddress(email); err != nil || a.Address != email {
		return "", fmt.Errorf("%w: e-mail inválido", apperr.ErrInvalid)
	}
	return email, nil
}

// CheckPassword confere o tamanho da senha nova.
func CheckPassword(password string) error {
	if n := utf8.RuneCountInString(password); n < minPassword || len(password) > maxPassword {
		return fmt.Errorf("%w: a senha deve ter de %d a %d caracteres", apperr.ErrInvalid, minPassword, maxPassword)
	}
	return nil
}
