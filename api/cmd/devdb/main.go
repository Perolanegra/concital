// Comando devdb: banco local de desenvolvimento, sem Docker nem sudo. Sobe um Postgres embutido na
// porta 5433 (dados em .devdb/, mantidos entre execuções), aplica as migrações, importa a semente e
// fica no ar até Ctrl+C.
//
//	go run ./cmd/devdb
package main

import (
	"context"
	"fmt"
	"log/slog"
	"os"
	"os/signal"
	"path/filepath"
	"syscall"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Perolanegra/concital/api/internal/catalog/postgres"
	"github.com/Perolanegra/concital/api/internal/platform/devpg"
)

func main() {
	if err := run(); err != nil {
		slog.Error("devdb parou", "err", err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	data, err := filepath.Abs(".devdb")
	if err != nil {
		return err
	}
	srv, err := devpg.Start(ctx, devpg.Options{Port: 5433, DataDir: data})
	if err != nil {
		return err
	}
	defer func() { _ = srv.Stop() }()

	owner, err := pgxpool.New(ctx, srv.OwnerURL)
	if err != nil {
		return err
	}
	err = postgres.SeedFromFile(ctx, owner, "../app/public/catalogo/salvador.json")
	owner.Close()
	if err != nil {
		return err
	}
	fmt.Printf("Postgres no ar.\n  API:  DATABASE_URL=%s JWT_SECRET=so-para-desenvolvimento-local-0123456789\n  dono: OWNER_DATABASE_URL=%s\nCtrl+C para parar.\n", srv.AppURL, srv.OwnerURL)
	<-ctx.Done()
	return nil
}
