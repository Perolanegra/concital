// Comando seed: importa o catálogo semente (JSON gerado do CSV), como dono do banco.
//
//	OWNER_DATABASE_URL=... go run ./cmd/seed [-file ../app/public/catalogo/salvador.json]
package main

import (
	"context"
	"flag"
	"log/slog"
	"os"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Perolanegra/concital/api/internal/catalog/postgres"
)

func main() {
	file := flag.String("file", "../app/public/catalogo/salvador.json", "JSON do catálogo")
	flag.Parse()
	ctx := context.Background()
	pool, err := pgxpool.New(ctx, os.Getenv("OWNER_DATABASE_URL"))
	if err == nil {
		defer pool.Close()
		err = postgres.SeedFromFile(ctx, pool, *file)
	}
	if err != nil {
		slog.Error("semente falhou", "err", err)
		os.Exit(1)
	}
	slog.Info("catálogo importado", "file", *file)
}
