// Comando migrate: aplica os papéis e as migrações numeradas, como dono do banco.
//
//	OWNER_DATABASE_URL=postgres://postgres:...@host/concital APP_DB_PASSWORD=... go run ./cmd/migrate
//
// APP_DB_PASSWORD troca a senha de desenvolvimento do papel da API; sem ela, a senha não muda.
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
		if password := os.Getenv("APP_DB_PASSWORD"); err == nil && password != "" {
			err = migrate.SetAppPassword(ctx, conn, password)
		}
	}
	if err != nil {
		slog.Error("migração falhou", "err", err)
		os.Exit(1)
	}
	slog.Info("migrações aplicadas")
}
