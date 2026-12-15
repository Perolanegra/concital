package postgres_test

import (
	"context"
	"errors"
	"fmt"
	"os"
	"testing"

	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
	"github.com/Perolanegra/concital/api/internal/catalog/httpapi"
	"github.com/Perolanegra/concital/api/internal/catalog/postgres"
	"github.com/Perolanegra/concital/api/internal/platform/db"
	"github.com/Perolanegra/concital/api/internal/platform/devpg"
)

var owner, app *pgxpool.Pool

// Um Postgres real para o pacote todo: migrações, semente e consultas pelo papel da API.
func TestMain(m *testing.M) {
	ctx := context.Background()
	srv, err := devpg.Start(ctx, devpg.Options{})
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	if owner, err = pgxpool.New(ctx, srv.OwnerURL); err == nil {
		app, err = pgxpool.New(ctx, srv.AppURL)
	}
	if err == nil {
		err = db.WithTx(ctx, owner, "", func(ctx context.Context) error {
			q, err := db.From(ctx)
			if err != nil {
				return err
			}
			return postgres.Import(ctx, q, seed())
		})
	}
	code := 1
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
	} else {
		code = m.Run()
	}
	app.Close()
	owner.Close()
	_ = srv.Stop()
	os.Exit(code)
}

func ptr(s string) *string { return &s }

func seed() domain.Catalog {
	c, err := httpapi.FromDTO(httpapi.CatalogDTO{
		City:   "Salvador",
		Places: []httpapi.PlaceDTO{{ID: "piaui", Name: "Piauí", Aliases: []string{"Bar do Piauí"}, GoodToKnow: ptr("Só Pix e dinheiro.")}},
		Dishes: []httpapi.DishDTO{
			{ID: "piaui--lambreta", Name: "Lambreta", PlaceID: "piaui", Signature: true, Tags: []string{"mariscos"}, ListIDs: []string{"lambretas"},
				Reports: []httpapi.ReportDTO{{ID: "r1", Text: "Boa.", Author: "Ana", Stars: 1}, {ID: "r2", Text: "Sinistra.", Author: "Igor", Stars: 3}}},
			{ID: "piaui--moela", Name: "Moela", PlaceID: "piaui"},
		},
		Lists: []httpapi.DishListDTO{{ID: "lambretas", Name: "Lambretas de Salvador", DishIDs: []string{"piaui--lambreta"}}},
	})
	if err != nil {
		panic(err)
	}
	return c
}

func asApp(t *testing.T, user string, fn func(ctx context.Context, q db.Querier) error) error {
	t.Helper()
	return db.WithTx(context.Background(), app, user, func(ctx context.Context) error {
		q, err := db.From(ctx)
		if err != nil {
			return err
		}
		return fn(ctx, q)
	})
}

func TestCatalogRoundTripThroughFactories(t *testing.T) {
	var c domain.Catalog
	err := asApp(t, "", func(ctx context.Context, _ db.Querier) error {
		var err error
		c, err = postgres.NewRepository().Catalog(ctx)
		return err
	})
	if err != nil {
		t.Fatal(err)
	}
	dishes := c.Dishes()
	if len(c.Places()) != 1 || len(dishes) != 2 || dishes[0].Name() != "Lambreta" {
		t.Fatalf("catálogo inesperado: %d lugares, %d pratos", len(c.Places()), len(dishes))
	}
	if top, _ := dishes[0].TopReport(); top.Author() != "Igor" {
		t.Fatalf("relato do topo: %s", top.Author())
	}
	if l := c.Lists(); len(l) != 1 || l[0].DishIDs()[0] != "piaui--lambreta" || dishes[0].ListIDs()[0] != "lambretas" {
		t.Fatal("listas não ligadas aos pratos")
	}
	if g := c.Places()[0].GoodToKnow(); g == nil || *g != "Só Pix e dinheiro." {
		t.Fatal("bom saber perdido")
	}
}

func TestImportIsIdempotent(t *testing.T) {
	err := db.WithTx(context.Background(), owner, "", func(ctx context.Context) error {
		q, _ := db.From(ctx)
		return postgres.Import(ctx, q, seed())
	})
	if err != nil {
		t.Fatal(err)
	}
	var n int
	if err := owner.QueryRow(context.Background(), "SELECT count(*) FROM reports").Scan(&n); err != nil || n != 2 {
		t.Fatalf("relatos duplicados ou erro: %d %v", n, err)
	}
}

// O papel da API lê o catálogo, mas não escreve nele.
func TestAppRoleCannotWriteCatalog(t *testing.T) {
	err := asApp(t, "", func(ctx context.Context, q db.Querier) error {
		_, err := q.Exec(ctx, "INSERT INTO places (id, name) VALUES ('x', 'Invasor')")
		return err
	})
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != "42501" {
		t.Fatalf("esperava permissão negada, veio %v", err)
	}
}

// RLS: cada pessoa só vê as próprias interações; sem usuário, não vê nada.
func TestInteractionsAreIsolatedPerUser(t *testing.T) {
	ana, bia := "11111111-1111-1111-1111-111111111111", "22222222-2222-2222-2222-222222222222"
	for _, u := range []string{ana, bia} {
		err := asApp(t, u, func(ctx context.Context, q db.Querier) error {
			if _, err := q.Exec(ctx, "INSERT INTO users (id, display_name) VALUES ($1, 'Pessoa')", u); err != nil {
				return err
			}
			_, err := q.Exec(ctx, "INSERT INTO interactions (user_id, dish_id, kind) VALUES ($1, 'piaui--lambreta', 'saved')", u)
			return err
		})
		if err != nil {
			t.Fatal(err)
		}
	}
	count := func(user string) int {
		var n int
		if err := asApp(t, user, func(ctx context.Context, q db.Querier) error {
			return q.QueryRow(ctx, "SELECT count(*) FROM interactions").Scan(&n)
		}); err != nil {
			t.Fatal(err)
		}
		return n
	}
	if count(ana) != 1 || count(bia) != 1 || count("") != 0 {
		t.Fatalf("isolamento falhou: ana=%d bia=%d anônimo=%d", count(ana), count(bia), count(""))
	}
	err := asApp(t, ana, func(ctx context.Context, q db.Querier) error {
		_, err := q.Exec(ctx, "INSERT INTO interactions (user_id, dish_id, kind) VALUES ($1, 'piaui--moela', 'saved')", bia)
		return err
	})
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != "42501" {
		t.Fatalf("Ana gravou em nome da Bia: %v", err)
	}
}
