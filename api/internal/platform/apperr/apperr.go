// Package apperr é o núcleo compartilhado de tipos de erro: os domínios embrulham estes erros, e a
// camada HTTP os converte em status, sem conhecer nenhum contexto.
package apperr

import "errors"

var (
	// ErrInvalid: regra de domínio violada (422).
	ErrInvalid = errors.New("dado inválido")
	// ErrNotFound: o recurso não existe (404).
	ErrNotFound = errors.New("não encontrado")
)
