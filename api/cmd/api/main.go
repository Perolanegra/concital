// Comando api: o servidor HTTP do Concital.
//
//	DATABASE_URL=postgres://concital_app:...@localhost:5433/concital?sslmode=disable JWT_SECRET=... go run ./cmd/api
//
// Com o argumento healthcheck, só confere se a API no ar responde (usado pelo container).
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

	"github.com/Perolanegra/concital/api/internal/platform/config"
	"github.com/Perolanegra/concital/api/internal/server"
)

func main() {
	command, fail := run, "api parou"
	if len(os.Args) > 1 && os.Args[1] == "healthcheck" {
		command, fail = healthcheck, "healthcheck falhou"
	}
	if err := command(); err != nil {
		slog.Error(fail, "err", err)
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

	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           server.New(pool, cfg.JWTSecret, cfg.CORSOrigins...),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		WriteTimeout:      30 * time.Second,
		IdleTimeout:       time.Minute,
	}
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

// healthcheck pergunta à API que roda neste container se ela e o banco respondem: a imagem não tem curl.
func healthcheck() error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	client := http.Client{Timeout: 3 * time.Second}
	res, err := client.Get("http://127.0.0.1:" + cfg.Port + "/healthz")
	if err != nil {
		return err
	}
	defer func() { _ = res.Body.Close() }()
	if res.StatusCode != http.StatusOK {
		return errors.New(res.Status)
	}
	return nil
}
