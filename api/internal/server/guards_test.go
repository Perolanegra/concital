package server_test

import (
	"context"
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"

	"github.com/jackc/pgx/v5"

	"github.com/Perolanegra/concital/api/internal/platform/devpg"
	"github.com/Perolanegra/concital/api/internal/platform/migrate"
)

func TestCORSOnlyForTheApp(t *testing.T) {
	ask := func(method, origin string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, "/api/v1/catalog", nil)
		req.Header.Set("Origin", origin)
		if method == http.MethodOptions {
			req.Header.Set("Access-Control-Request-Method", http.MethodGet)
		}
		rec := httptest.NewRecorder()
		api.ServeHTTP(rec, req)
		return rec
	}
	for _, method := range []string{http.MethodOptions, http.MethodGet} {
		if got := ask(method, appOrigin).Header().Get("Access-Control-Allow-Origin"); got != appOrigin {
			t.Errorf("%s do app: Allow-Origin %q", method, got)
		}
		if got := ask(method, "https://outro.example").Header().Get("Access-Control-Allow-Origin"); got != "" {
			t.Errorf("%s de outro site: Allow-Origin %q", method, got)
		}
	}
	if rec := ask(http.MethodOptions, appOrigin); rec.Code != http.StatusNoContent || rec.Header().Get("Access-Control-Allow-Headers") == "" {
		t.Errorf("pergunta prévia: %d %v", rec.Code, rec.Header())
	}
}

// Em produção, a senha de desenvolvimento (pública no repositório) deixa de valer.
func TestSetAppPassword(t *testing.T) {
	ctx := context.Background()
	const strong = `nova 'senha' forte`
	conn, err := pgx.ConnectConfig(ctx, owner.Config().ConnConfig.Copy())
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = conn.Close(ctx) }()
	if err := migrate.SetAppPassword(ctx, conn, strong); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		c, err := pgx.ConnectConfig(ctx, owner.Config().ConnConfig.Copy())
		if err != nil {
			t.Fatal(err)
		}
		defer func() { _ = c.Close(ctx) }()
		if err := migrate.SetAppPassword(ctx, c, devpg.AppPassword); err != nil {
			t.Fatal(err)
		}
	})

	login := func(password string) error {
		u, err := url.Parse(appURL)
		if err != nil {
			t.Fatal(err)
		}
		u.User = url.UserPassword(devpg.AppRole, password)
		c, err := pgx.Connect(ctx, u.String())
		if err != nil {
			return err
		}
		return c.Close(ctx)
	}
	if err := login(strong); err != nil {
		t.Errorf("senha nova: %v", err)
	}
	if login(devpg.AppPassword) == nil {
		t.Error("a senha de desenvolvimento ainda entra")
	}
}
