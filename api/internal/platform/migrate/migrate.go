// Package migrate aplica os papéis (init/) e as migrações numeradas (migrations/), em ordem e uma vez só.
package migrate

import (
	"context"
	"fmt"
	"io/fs"
	"path"
	"sort"

	"github.com/jackc/pgx/v5"
)

// Run roda como dono do banco (superusuário em desenvolvimento).
func Run(ctx context.Context, conn *pgx.Conn, files fs.FS) error {
	inits, err := sorted(files, "init")
	if err != nil {
		return err
	}
	for _, name := range inits { // idempotentes: rodam sempre
		if err := execFile(ctx, conn, files, name); err != nil {
			return err
		}
	}
	if _, err := conn.Exec(ctx, `CREATE TABLE IF NOT EXISTS schema_migrations (
		version text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())`); err != nil {
		return err
	}
	migrations, err := sorted(files, "migrations")
	if err != nil {
		return err
	}
	for _, name := range migrations {
		version := path.Base(name)
		var applied bool
		if err := conn.QueryRow(ctx, "SELECT EXISTS (SELECT 1 FROM schema_migrations WHERE version = $1)", version).Scan(&applied); err != nil {
			return err
		}
		if applied {
			continue
		}
		if err := pgx.BeginFunc(ctx, conn, func(tx pgx.Tx) error {
			if err := execFile(ctx, tx.Conn(), files, name); err != nil {
				return err
			}
			_, err := tx.Exec(ctx, "INSERT INTO schema_migrations (version) VALUES ($1)", version)
			return err
		}); err != nil {
			return fmt.Errorf("migração %s: %w", version, err)
		}
	}
	return nil
}

// SetAppPassword troca a senha do papel da API. ALTER ROLE não aceita parâmetro: o Postgres monta o comando.
func SetAppPassword(ctx context.Context, conn *pgx.Conn, password string) error {
	var sql string
	if err := conn.QueryRow(ctx, "SELECT format('ALTER ROLE concital_app PASSWORD %L', $1::text)", password).Scan(&sql); err != nil {
		return err
	}
	_, err := conn.Exec(ctx, sql)
	return err
}

func sorted(files fs.FS, dir string) ([]string, error) {
	names, err := fs.Glob(files, dir+"/*.sql")
	sort.Strings(names)
	return names, err
}

func execFile(ctx context.Context, conn *pgx.Conn, files fs.FS, name string) error {
	sql, err := fs.ReadFile(files, name)
	if err != nil {
		return err
	}
	// Sem argumentos, o pgx usa o protocolo simples: aceita vários comandos no mesmo arquivo.
	if _, err := conn.Exec(ctx, string(sql)); err != nil {
		return fmt.Errorf("%s: %w", name, err)
	}
	return nil
}
