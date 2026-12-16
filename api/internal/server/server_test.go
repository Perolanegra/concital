package server_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"

	cataloghttp "github.com/Perolanegra/concital/api/internal/catalog/httpapi"
	catalogpg "github.com/Perolanegra/concital/api/internal/catalog/postgres"
	"github.com/Perolanegra/concital/api/internal/platform/devpg"
	"github.com/Perolanegra/concital/api/internal/server"
)

const appOrigin = "https://app.example"

var (
	appURL string
	owner  *pgxpool.Pool
	api    http.Handler
)

// A API inteira contra um Postgres real, com a semente de verdade.
func TestMain(m *testing.M) {
	ctx := context.Background()
	srv, err := devpg.Start(ctx, devpg.Options{})
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	appURL = srv.AppURL
	var app *pgxpool.Pool
	if owner, err = pgxpool.New(ctx, srv.OwnerURL); err == nil {
		app, err = pgxpool.New(ctx, srv.AppURL)
	}
	if err == nil {
		err = catalogpg.SeedFromFile(ctx, owner, "../../../app/public/catalogo/salvador.json")
	}
	code := 1
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
	} else {
		api = server.New(app, strings.Repeat("s", 32), appOrigin)
		code = m.Run()
		app.Close()
	}
	owner.Close()
	_ = srv.Stop()
	os.Exit(code)
}

// call faz o pedido, confere o status e lê a resposta em T.
func call[T any](t *testing.T, method, path, token string, body any, status int) T {
	t.Helper()
	raw, err := json.Marshal(body)
	if err != nil {
		t.Fatal(err)
	}
	req := httptest.NewRequest(method, "/api/v1"+path, bytes.NewReader(raw))
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	rec := httptest.NewRecorder()
	api.ServeHTTP(rec, req)
	if rec.Code != status {
		t.Fatalf("%s %s: esperava %d, veio %d %s", method, path, status, rec.Code, rec.Body)
	}
	var out T
	if rec.Body.Len() > 0 {
		if err := json.Unmarshal(rec.Body.Bytes(), &out); err != nil {
			t.Fatal(err)
		}
	}
	return out
}

type session struct {
	AccessToken, RefreshToken string
	User                      struct{ ID, Name string }
}
type failure struct{ Code, Message string }
type published struct {
	ID, PlaceID string
	DishID      *string
}
type similar struct {
	Code           string
	Places, Dishes []struct{ ID, Name string }
}
type m = map[string]any

func register(t *testing.T, name string) session {
	t.Helper()
	return call[session](t, "POST", "/auth/register", "", m{"name": name, "email": name + "@teste.com", "password": "senha-boa-123"}, 201)
}

func dish(t *testing.T, token, id string) cataloghttp.DishDTO {
	t.Helper()
	for _, d := range call[cataloghttp.CatalogDTO](t, "GET", "/catalog", token, nil, 200).Dishes {
		if d.ID == id {
			return d
		}
	}
	t.Fatalf("prato %s fora do catálogo", id)
	return cataloghttp.DishDTO{}
}

func TestAccountLifecycle(t *testing.T) {
	s := register(t, "Conta")
	if s.User.Name != "Conta" || s.AccessToken == "" {
		t.Fatalf("sessão inesperada: %+v", s)
	}
	call[failure](t, "POST", "/auth/register", "", m{"name": "Outra", "email": " CONTA@teste.com", "password": "senha-boa-123"}, 409)
	call[failure](t, "POST", "/auth/register", "", m{"name": "Curta", "email": "curta@teste.com", "password": "123"}, 422)

	call[session](t, "POST", "/auth/login", "", m{"email": "Conta@teste.com", "password": "senha-boa-123"}, 200)
	wrong := call[failure](t, "POST", "/auth/login", "", m{"email": "conta@teste.com", "password": "errada-123"}, 401)
	ghost := call[failure](t, "POST", "/auth/login", "", m{"email": "ninguem@teste.com", "password": "errada-123"}, 401)
	if wrong != ghost {
		t.Fatalf("a resposta revela se o e-mail existe: %v %v", wrong, ghost)
	}

	// O refresh token vale uma vez só.
	next := call[session](t, "POST", "/auth/refresh", "", m{"refreshToken": s.RefreshToken}, 200)
	call[failure](t, "POST", "/auth/refresh", "", m{"refreshToken": s.RefreshToken}, 401)
	call[any](t, "POST", "/auth/logout", "", m{"refreshToken": next.RefreshToken}, 204)
	call[failure](t, "POST", "/auth/refresh", "", m{"refreshToken": next.RefreshToken}, 401)
	call[failure](t, "GET", "/catalog", "token-falso", nil, 401)
}

func TestFirstReportCreatesPlaceAndDish(t *testing.T) {
	ana, bia := register(t, "Ana"), register(t, "Bia")
	report := m{"kind": "food", "place": m{"name": "Mar de Dentro"}, "dish": m{"name": "Moqueca de arraia"}, "neighborhood": " Ribeira ",
		"text": "Veio fervendo.", "rating": 5, "priceCents": 5990}
	call[failure](t, "POST", "/reports", "", report, 401)
	out := call[published](t, "POST", "/reports", ana.AccessToken, report, 201)

	// O segundo relato se associa ao mesmo prato: a nota entra na média, o preço continua o do original, e
	// cada relato guarda o próprio bairro.
	second := m{"kind": "food", "place": m{"id": out.PlaceID}, "dish": m{"id": *out.DishID}, "neighborhood": "Pituba", "text": "Boa, mas demorou.", "rating": 3, "priceCents": 8000}
	call[published](t, "POST", "/reports", bia.AccessToken, second, 201)
	d := dish(t, "", *out.DishID)
	if len(d.Reports) != 2 || d.Reports[0].Author != "Ana" || *d.Reports[0].Rating != 5 || *d.Reports[1].Rating != 3 || d.Reports[0].CreatedAt == nil {
		t.Fatalf("relatos inesperados: %+v", d.Reports)
	}
	if *d.Reports[0].Neighborhood != "Ribeira" || *d.Reports[1].Neighborhood != "Pituba" {
		t.Fatalf("bairros: %s e %s", *d.Reports[0].Neighborhood, *d.Reports[1].Neighborhood)
	}
	if *d.PriceApprox != "R$ 59,90" {
		t.Fatalf("preço: %s", *d.PriceApprox)
	}

	// Prato de outro lugar não passa, e o erro não deixa nada gravado.
	call[failure](t, "POST", "/reports", ana.AccessToken, m{"kind": "food", "place": m{"id": "piaui"}, "dish": m{"id": *out.DishID}, "text": "x", "rating": 4}, 404)
}

func TestReportWithoutDishBelongsToThePlace(t *testing.T) {
	s := register(t, "Caio")
	call[failure](t, "POST", "/reports", s.AccessToken, m{"kind": "service", "place": m{"id": "piaui"}, "text": "Cheio.", "rating": 4, "priceCents": 100}, 422)
	for _, kind := range []string{"", "food", "outro"} { // sem tipo, gastronômica sem prato e tipo que não existe
		call[failure](t, "POST", "/reports", s.AccessToken, m{"kind": kind, "place": m{"id": "piaui"}, "text": "Cheio.", "rating": 4}, 422)
	}
	call[published](t, "POST", "/reports", s.AccessToken, m{"kind": "service", "place": m{"id": "piaui"}, "text": "Chegue cedo.", "rating": 4}, 201)
	for _, p := range call[cataloghttp.CatalogDTO](t, "GET", "/catalog", "", nil, 200).Places {
		if p.ID == "piaui" && len(p.Reports) == 1 && p.Reports[0].Text == "Chegue cedo." {
			return
		}
	}
	t.Fatal("o relato não apareceu no lugar")
}

func TestSimilarNamesAskBeforeCreating(t *testing.T) {
	s := register(t, "Duda")
	for name, want := range map[string]string{"boteco franca": "Boteco do França", "PIAUI": "Piauí", "Bar do Piauí": "Piauí", "gilsons": "Gilson's"} {
		got := call[similar](t, "POST", "/reports", s.AccessToken, m{"kind": "service", "place": m{"name": name}, "text": "Bom.", "rating": 4}, 409)
		if got.Code != "similar" || len(got.Places) == 0 || got.Places[0].Name != want {
			t.Errorf("%s: esperava %s, veio %+v", name, want, got)
		}
	}
	got := call[similar](t, "POST", "/reports", s.AccessToken, m{"kind": "food", "place": m{"id": "piaui"}, "dish": m{"name": "lambretas"}, "text": "Bom.", "rating": 4}, 409)
	if len(got.Dishes) != 1 || got.Dishes[0].Name != "Lambreta" {
		t.Errorf("prato parecido: %+v", got)
	}
	call[published](t, "POST", "/reports", s.AccessToken, m{"kind": "service", "place": m{"name": "Boteco Franca"}, "text": "É outro.", "rating": 4, "confirmed": true}, 201)
}

func TestStarCountsOncePerPerson(t *testing.T) {
	ana, bia := register(t, "Eva"), register(t, "Fabi")
	path := "/reports/piaui--lambreta--1/star"
	call[failure](t, "PUT", path, "", nil, 401)
	call[any](t, "PUT", path, ana.AccessToken, nil, 204)
	call[any](t, "PUT", path, ana.AccessToken, nil, 204)
	call[any](t, "PUT", path, bia.AccessToken, nil, 204)
	if r := dish(t, ana.AccessToken, "piaui--lambreta").Reports[0]; r.Stars != 2 || !r.Starred {
		t.Fatalf("esperava 2 estrelas, uma da Eva: %+v", r)
	}
	call[any](t, "DELETE", path, ana.AccessToken, nil, 204)
	if r := dish(t, ana.AccessToken, "piaui--lambreta").Reports[0]; r.Stars != 1 || r.Starred {
		t.Fatalf("esperava 1 estrela, de outra pessoa: %+v", r)
	}
	call[failure](t, "PUT", "/reports/nao-existe/star", ana.AccessToken, nil, 404)
}

// Ocultar um lugar tira junto os pratos e os relatos dele, sem quebrar o catálogo.
func TestHiddenPlaceLeavesTheCatalog(t *testing.T) {
	s := register(t, "Gal")
	out := call[published](t, "POST", "/reports", s.AccessToken, m{"kind": "food", "place": m{"name": "Xpto Qwerty"}, "dish": m{"name": "Nada"}, "text": "Spam.", "rating": 1}, 201)
	if _, err := owner.Exec(context.Background(), "UPDATE places SET hidden_at = now() WHERE id = $1", out.PlaceID); err != nil {
		t.Fatal(err)
	}
	for _, d := range call[cataloghttp.CatalogDTO](t, "GET", "/catalog", "", nil, 200).Dishes {
		if d.ID == *out.DishID {
			t.Fatal("prato de lugar oculto apareceu")
		}
	}
	call[failure](t, "POST", "/reports", s.AccessToken, m{"kind": "service", "place": m{"id": out.PlaceID}, "text": "De novo.", "rating": 1}, 404)
}
