package httpx

import (
	"context"
	"net/http"
	"strings"

	"github.com/Perolanegra/concital/api/internal/platform/apperr"
)

// TokenVerifier confere um access token e devolve o id do usuário (o contexto identity o implementa).
type TokenVerifier interface {
	Verify(token string) (userID string, err error)
}

type userKey struct{}

// UserID é o usuário da requisição; vazio quando é anônima.
func UserID(ctx context.Context) string {
	id, _ := ctx.Value(userKey{}).(string)
	return id
}

// Authenticate lê o Bearer, se houver. Sem token a requisição segue anônima; com token ruim, para aqui.
func Authenticate(verifier TokenVerifier, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		token, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok {
			next.ServeHTTP(w, r)
			return
		}
		id, err := verifier.Verify(token)
		if err != nil {
			WriteError(w, err)
			return
		}
		next.ServeHTTP(w, r.WithContext(context.WithValue(r.Context(), userKey{}, id)))
	})
}

// RequireUser recusa requisição anônima.
func RequireUser(next http.HandlerFunc) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if UserID(r.Context()) == "" {
			WriteError(w, apperr.ErrUnauthorized)
			return
		}
		next(w, r)
	})
}
