// Package devpg sobe um Postgres real embutido (binários baixados uma vez, sem Docker nem sudo), aplica
// as migrações e devolve as conexões. Usado nos testes de integração e no banco local (cmd/devdb).
package devpg

import (
	"context"
	"fmt"
	"io"
	"net"
	"os"
	"path/filepath"

	embeddedpostgres "github.com/fergusstrange/embedded-postgres"
	"github.com/jackc/pgx/v5"

	dbfiles "github.com/Perolanegra/concital/api/db"
	"github.com/Perolanegra/concital/api/internal/platform/migrate"
)

const (
	database = "concital"
	// AppRole e AppPassword: o papel da API (db/init/00_roles.sql), sem privilégio de dono.
	AppRole     = "concital_app"
	AppPassword = "concital_app_dev"
)

// Server é um Postgres em execução.
type Server struct {
	pg       *embeddedpostgres.EmbeddedPostgres
	OwnerURL string // superusuário: migrações e semente
	AppURL   string // papel da API: o RLS vale
}

// Options: Port 0 escolhe uma porta livre; DataDir vazio usa uma pasta temporária (some ao parar).
type Options struct {
	Port    uint32
	DataDir string
	Logs    io.Writer
}

// Start sobe o servidor e aplica as migrações.
func Start(ctx context.Context, opt Options) (*Server, error) {
	port := opt.Port
	if port == 0 {
		free, err := freePort()
		if err != nil {
			return nil, err
		}
		port = free
	}
	runtime, err := os.MkdirTemp("", "concital-pg-")
	if err != nil {
		return nil, err
	}
	data := opt.DataDir
	if data == "" {
		data = filepath.Join(runtime, "data")
	}
	logs := opt.Logs
	if logs == nil {
		logs = io.Discard
	}
	pg := embeddedpostgres.NewDatabase(embeddedpostgres.DefaultConfig().
		Version(embeddedpostgres.V18).Port(port).Database(database).
		RuntimePath(filepath.Join(runtime, "run")).DataPath(data).Logger(logs))
	if err := pg.Start(); err != nil {
		return nil, fmt.Errorf("postgres embutido: %w", err)
	}
	s := &Server{
		pg:       pg,
		OwnerURL: fmt.Sprintf("postgres://postgres:postgres@localhost:%d/%s?sslmode=disable", port, database),
		AppURL:   fmt.Sprintf("postgres://%s:%s@localhost:%d/%s?sslmode=disable", AppRole, AppPassword, port, database),
	}
	conn, err := pgx.Connect(ctx, s.OwnerURL)
	if err != nil {
		_ = s.Stop()
		return nil, err
	}
	defer func() { _ = conn.Close(ctx) }()
	if err := migrate.Run(ctx, conn, dbfiles.FS); err != nil {
		_ = s.Stop()
		return nil, err
	}
	return s, nil
}

// Stop para o servidor.
func (s *Server) Stop() error { return s.pg.Stop() }

func freePort() (uint32, error) {
	l, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return 0, err
	}
	defer func() { _ = l.Close() }()
	addr, ok := l.Addr().(*net.TCPAddr)
	if !ok {
		return 0, fmt.Errorf("endereço inesperado %v", l.Addr())
	}
	return uint32(addr.Port), nil
}
