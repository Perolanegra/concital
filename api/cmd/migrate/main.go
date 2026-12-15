// Comando migrate: aplica os papéis e as migrações numeradas, como dono do banco.
//
//	OWNER_DATABASE_URL=postgres://postgres:...@host/concital go run ./cmd/migrate
package main

import (
	"context"
	"log/slog"
	"os"

	"github.com/jackc/pgx/v5"

	dbfiles "github.com/Perolanegra/concital/api/db"
	"github.com/Perolanegra/concital/api/internal/platform/migrate"
)

func main() {
	ctx := context.Background()
	conn, err := pgx.Connect(ctx, os.Getenv("OWNER_DATABASE_URL"))
	if err == nil {
		defer func() { _ = conn.Close(ctx) }()
		err = migrate.Run(ctx, conn, dbfiles.FS)
	}
	if err != nil {
		slog.Error("migração falhou", "err", err)
		os.Exit(1)
	}
	slog.Info("migrações aplicadas")
}
