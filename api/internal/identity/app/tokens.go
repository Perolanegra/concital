package app

import (
	"crypto/rand"
	"crypto/sha256"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"github.com/Perolanegra/concital/api/internal/platform/apperr"
)

const (
	accessTTL  = 15 * time.Minute
	refreshTTL = 60 * 24 * time.Hour
)

// Tokens assina e confere os access tokens (JWT, HS256).
type Tokens struct {
	secret []byte
}

// NewTokens recebe a chave (JWT_SECRET).
func NewTokens(secret string) *Tokens { return &Tokens{secret: []byte(secret)} }

func (t *Tokens) sign(userID string) (string, error) {
	now := time.Now()
	return jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.RegisteredClaims{
		Subject:   userID,
		IssuedAt:  jwt.NewNumericDate(now),
		ExpiresAt: jwt.NewNumericDate(now.Add(accessTTL)),
	}).SignedString(t.secret)
}

// Verify devolve o usuário de um access token válido.
func (t *Tokens) Verify(token string) (string, error) {
	var claims jwt.RegisteredClaims
	_, err := jwt.ParseWithClaims(token, &claims, func(*jwt.Token) (any, error) { return t.secret, nil },
		jwt.WithValidMethods([]string{jwt.SigningMethodHS256.Alg()}), jwt.WithExpirationRequired())
	if err != nil || claims.Subject == "" {
		return "", apperr.ErrUnauthorized
	}
	return claims.Subject, nil
}

// newRefresh cria um refresh token e o hash que vai para o banco.
func newRefresh() (token string, hash []byte) {
	token = rand.Text()
	return token, hashRefresh(token)
}

func hashRefresh(token string) []byte {
	sum := sha256.Sum256([]byte(token))
	return sum[:]
}
