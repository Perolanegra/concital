// Package db cuida da transação por requisição: cada requisição roda numa transação em que o usuário
// atual vai em `SET LOCAL app.current_user`, que as políticas de RLS do Postgres leem.
package db

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Querier é o que os repositórios usam: a transação da requisição.
type Querier interface {
	Exec(ctx context.Context, sql string, args ...any) (pgconn.CommandTag, error)
	Query(ctx context.Context, sql string, args ...any) (pgx.Rows, error)
	QueryRow(ctx context.Context, sql string, args ...any) pgx.Row
}

// ErrNoTx: repositório chamado fora de uma transação (erro de programação).
var ErrNoTx = errors.New("db: sem transação no contexto")

type txKey struct{}

// WithTx abre a transação, grava o usuário (vazio = anônimo) e confirma se fn não falhar.
func WithTx(ctx context.Context, pool *pgxpool.Pool, userID string, fn func(context.Context) error) error {
	tx, err := pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }() // sem efeito depois do Commit
	if _, err := tx.Exec(ctx, "SELECT set_config('app.current_user', $1, true)", userID); err != nil {
		return err
	}
	if err := fn(context.WithValue(ctx, txKey{}, tx)); err != nil {
		return err
	}
	return tx.Commit(ctx)
}

// ActAs troca o usuário da transação: no cadastro e no login, ele só é conhecido depois que ela abriu.
func ActAs(ctx context.Context, userID string) error {
	q, err := From(ctx)
	if err != nil {
		return err
	}
	_, err = q.Exec(ctx, "SELECT set_config('app.current_user', $1, true)", userID)
	return err
}

// From devolve a transação da requisição.
func From(ctx context.Context) (Querier, error) {
	q, ok := ctx.Value(txKey{}).(Querier)
	if !ok {
		return nil, ErrNoTx
	}
	return q, nil
}
