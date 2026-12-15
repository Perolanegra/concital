// Comando api: o servidor HTTP do Concital.
//
//	DATABASE_URL=postgres://concital_app:...@localhost:5433/concital?sslmode=disable go run ./cmd/api
package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	catalogapp "github.com/Perolanegra/concital/api/internal/catalog/app"
	"github.com/Perolanegra/concital/api/internal/catalog/httpapi"
	"github.com/Perolanegra/concital/api/internal/catalog/postgres"
	"github.com/Perolanegra/concital/api/internal/platform/config"
	"github.com/Perolanegra/concital/api/internal/platform/httpx"
)

func main() {
	if err := run(); err != nil {
		slog.Error("api parou", "err", err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	cfg, err := config.Load()
	if err != nil {
		return err
	}
	pool, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	// Montagem das dependências por construtor: repositório → caso de uso → handler.
	tx := func(h http.Handler) http.Handler { return httpx.Transactional(pool, h) }
	mux := http.NewServeMux()
	httpapi.NewHandler(catalogapp.NewService(postgres.NewRepository())).Routes(mux, tx)
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		if err := pool.Ping(r.Context()); err != nil {
			httpx.WriteError(w, err)
			return
		}
		httpx.WriteJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	srv := &http.Server{Addr: ":" + cfg.Port, Handler: mux, ReadHeaderTimeout: 5 * time.Second}
	errs := make(chan error, 1)
	go func() { errs <- srv.ListenAndServe() }()
	slog.Info("api no ar", "port", cfg.Port)

	select {
	case err := <-errs:
		return err
	case <-ctx.Done():
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		if err := srv.Shutdown(shutdown); err != nil && !errors.Is(err, http.ErrServerClosed) {
			return err
		}
		return nil
	}
}
