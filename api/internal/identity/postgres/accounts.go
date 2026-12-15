// Package postgres guarda as contas em SQL, dentro da transação da requisição.
package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"github.com/Perolanegra/concital/api/internal/identity/app"
	"github.com/Perolanegra/concital/api/internal/identity/domain"
	"github.com/Perolanegra/concital/api/internal/platform/db"
)

const uniqueViolation = "23505"

// Accounts implementa app.Accounts.
type Accounts struct{}

// NewAccounts cria o repositório.
func NewAccounts() *Accounts { return &Accounts{} }

var _ app.Accounts = (*Accounts)(nil)

// Create grava a pessoa já agindo como ela: o RLS só aceita linhas do próprio usuário.
func (Accounts) Create(ctx context.Context, name, email, passwordHash string) (domain.User, error) {
	q, err := db.From(ctx)
	if err != nil {
		return domain.User{}, err
	}
	var id string
	if err := q.QueryRow(ctx, "SELECT gen_random_uuid()::text").Scan(&id); err != nil {
		return domain.User{}, err
	}
	user, err := domain.NewUser(id, name)
	if err != nil {
		return domain.User{}, err
	}
	if err := db.ActAs(ctx, id); err != nil {
		return domain.User{}, err
	}
	if _, err := q.Exec(ctx, "INSERT INTO users (id, display_name) VALUES ($1, $2)", id, user.Name()); err != nil {
		return domain.User{}, err
	}
	_, err = q.Exec(ctx, "INSERT INTO credentials (user_id, email, password_hash) VALUES ($1, $2, $3)", id, email, passwordHash)
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == uniqueViolation {
		return domain.User{}, domain.ErrEmailTaken
	}
	return user, err
}

// Credential lê a conta pela função do banco: ainda não há usuário para o RLS.
func (Accounts) Credential(ctx context.Context, email string) (string, string, error) {
	q, err := db.From(ctx)
	if err != nil {
		return "", "", err
	}
	var id, hash string
	err = q.QueryRow(ctx, "SELECT user_id::text, password_hash FROM credential_by_email($1)", email).Scan(&id, &hash)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", "", domain.ErrBadLogin
	}
	return id, hash, err
}

// Open guarda o refresh token e lê o nome da pessoa.
func (Accounts) Open(ctx context.Context, userID string, refreshHash []byte, expires time.Time) (domain.User, error) {
	q, err := db.From(ctx)
	if err != nil {
		return domain.User{}, err
	}
	if err := db.ActAs(ctx, userID); err != nil {
		return domain.User{}, err
	}
	if _, err := q.Exec(ctx, "INSERT INTO refresh_tokens (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", refreshHash, userID, expires); err != nil {
		return domain.User{}, err
	}
	var name string
	if err := q.QueryRow(ctx, "SELECT display_name FROM users WHERE id = $1", userID).Scan(&name); err != nil {
		return domain.User{}, err
	}
	return domain.NewUser(userID, name)
}

// TakeRefresh gasta o token pela função do banco.
func (Accounts) TakeRefresh(ctx context.Context, refreshHash []byte) (string, error) {
	q, err := db.From(ctx)
	if err != nil {
		return "", err
	}
	var id string
	err = q.QueryRow(ctx, "SELECT take_refresh_token($1)::text", refreshHash).Scan(&id)
	if errors.Is(err, pgx.ErrNoRows) {
		return "", domain.ErrBadRefresh
	}
	return id, err
}
