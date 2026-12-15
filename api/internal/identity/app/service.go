// Package app tem os casos de uso da conta: criar, entrar, renovar e sair.
package app

import (
	"context"
	"time"

	"github.com/Perolanegra/concital/api/internal/identity/domain"
)

// Accounts é a porta do banco (o postgres a implementa).
type Accounts interface {
	// Create grava a pessoa e a credencial, e devolve o usuário novo; ErrEmailTaken se o e-mail já tem conta.
	Create(ctx context.Context, name, email, passwordHash string) (domain.User, error)
	// Credential devolve o id e o hash da senha; ErrBadLogin se o e-mail não tem conta.
	Credential(ctx context.Context, email string) (userID, passwordHash string, err error)
	// Open passa a agir como a pessoa, guarda o refresh token dela e a devolve.
	Open(ctx context.Context, userID string, refreshHash []byte, expires time.Time) (domain.User, error)
	// TakeRefresh gasta o refresh token e devolve de quem era; ErrBadRefresh se não vale.
	TakeRefresh(ctx context.Context, refreshHash []byte) (userID string, err error)
}

// Session é o que o app guarda depois de entrar.
type Session struct {
	Access  string
	Refresh string
	User    domain.User
}

// Service são os casos de uso.
type Service struct {
	accounts Accounts
	tokens   *Tokens
}

// NewService recebe as dependências por construtor.
func NewService(accounts Accounts, tokens *Tokens) *Service {
	return &Service{accounts: accounts, tokens: tokens}
}

// Register cria a conta e já entra.
func (s *Service) Register(ctx context.Context, name, email, password string) (Session, error) {
	email, err := domain.NewEmail(email)
	if err != nil {
		return Session{}, err
	}
	if err := domain.CheckPassword(password); err != nil {
		return Session{}, err
	}
	user, err := s.accounts.Create(ctx, name, email, hashPassword(password))
	if err != nil {
		return Session{}, err
	}
	return s.open(ctx, user.ID())
}

// Login confere a senha e abre uma sessão.
func (s *Service) Login(ctx context.Context, email, password string) (Session, error) {
	userID, hash, err := s.accounts.Credential(ctx, email)
	if err != nil {
		return Session{}, err
	}
	if !passwordMatches(password, hash) {
		return Session{}, domain.ErrBadLogin
	}
	return s.open(ctx, userID)
}

// Refresh troca um refresh token por uma sessão nova. O antigo deixa de valer.
func (s *Service) Refresh(ctx context.Context, refresh string) (Session, error) {
	userID, err := s.accounts.TakeRefresh(ctx, hashRefresh(refresh))
	if err != nil {
		return Session{}, err
	}
	return s.open(ctx, userID)
}

// Logout encerra a sessão. Sair de uma sessão que já não vale não é erro para quem está saindo.
func (s *Service) Logout(ctx context.Context, refresh string) {
	_, _ = s.accounts.TakeRefresh(ctx, hashRefresh(refresh))
}

func (s *Service) open(ctx context.Context, userID string) (Session, error) {
	refresh, hash := newRefresh()
	user, err := s.accounts.Open(ctx, userID, hash, time.Now().Add(refreshTTL))
	if err != nil {
		return Session{}, err
	}
	access, err := s.tokens.sign(userID)
	if err != nil {
		return Session{}, err
	}
	return Session{Access: access, Refresh: refresh, User: user}, nil
}
