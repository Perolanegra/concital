// Package httpx reúne o que é comum aos handlers: JSON, erros no formato da API e a transação por
// requisição.
package httpx

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"log/slog"
	"net/http"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Perolanegra/concital/api/internal/platform/apperr"
	"github.com/Perolanegra/concital/api/internal/platform/db"
)

// ErrorBody é o formato de erro da API: { "code": "...", "message": "..." }.
type ErrorBody struct {
	Code    string `json:"code"`
	Message string `json:"message"`
}

// WriteJSON responde com JSON.
func WriteJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(body); err != nil {
		slog.Error("falha ao escrever JSON", "err", err)
	}
}

// WriteError converte um erro em resposta HTTP, num lugar só.
func WriteError(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, apperr.ErrInvalid):
		WriteJSON(w, http.StatusUnprocessableEntity, ErrorBody{Code: "invalid", Message: err.Error()})
	case errors.Is(err, apperr.ErrNotFound):
		WriteJSON(w, http.StatusNotFound, ErrorBody{Code: "not_found", Message: err.Error()})
	default:
		slog.Error("erro interno", "err", err)
		WriteJSON(w, http.StatusInternalServerError, ErrorBody{Code: "internal", Message: "erro interno"})
	}
}

var errRollback = errors.New("resposta de erro: desfaz a transação")

// Transactional roda o handler numa transação por requisição. A resposta fica num buffer e só sai
// depois do commit: o cliente nunca recebe sucesso de algo que não foi gravado.
func Transactional(pool *pgxpool.Pool, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		buf := &bufferedWriter{header: http.Header{}, status: http.StatusOK}
		err := db.WithTx(r.Context(), pool, userID(r.Context()), func(ctx context.Context) error {
			next.ServeHTTP(buf, r.WithContext(ctx))
			if buf.status >= http.StatusBadRequest {
				return errRollback
			}
			return nil
		})
		if err != nil && !errors.Is(err, errRollback) {
			WriteError(w, err)
			return
		}
		buf.flushTo(w)
	})
}

// userID é o usuário logado. Sem login ainda (vem com o JWT): todos anônimos.
func userID(context.Context) string { return "" }

type bufferedWriter struct {
	header http.Header
	status int
	body   bytes.Buffer
}

func (b *bufferedWriter) Header() http.Header         { return b.header }
func (b *bufferedWriter) WriteHeader(status int)      { b.status = status }
func (b *bufferedWriter) Write(p []byte) (int, error) { return b.body.Write(p) }

func (b *bufferedWriter) flushTo(w http.ResponseWriter) {
	for k, v := range b.header {
		w.Header()[k] = v
	}
	w.WriteHeader(b.status)
	if _, err := w.Write(b.body.Bytes()); err != nil {
		slog.Error("falha ao enviar resposta", "err", err)
	}
}
