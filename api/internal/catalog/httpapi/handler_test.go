package httpapi_test

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/Perolanegra/concital/api/internal/catalog/domain"
	"github.com/Perolanegra/concital/api/internal/catalog/httpapi"
)

type fakeReader struct {
	catalog domain.Catalog
	err     error
}

func (f fakeReader) Catalog(context.Context) (domain.Catalog, error) { return f.catalog, f.err }

func serve(t *testing.T, reader httpapi.CatalogReader) *httptest.ResponseRecorder {
	t.Helper()
	mux := http.NewServeMux()
	httpapi.NewHandler(reader).Routes(mux, func(h http.Handler) http.Handler { return h })
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/catalog", nil))
	return rec
}

func TestCatalogRespondsWithAppShape(t *testing.T) {
	c, err := httpapi.FromDTO(httpapi.CatalogDTO{
		City:   "Salvador",
		Places: []httpapi.PlaceDTO{{ID: "piaui", Name: "Piauí"}},
		Dishes: []httpapi.DishDTO{{ID: "piaui--lambreta", Name: "Lambreta", PlaceID: "piaui", Signature: true,
			Reports: []httpapi.ReportDTO{{ID: "r1", Text: "Sinistra.", Author: "Equipe Concital"}}}},
	})
	if err != nil {
		t.Fatal(err)
	}
	rec := serve(t, fakeReader{catalog: c})
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d", rec.Code)
	}
	var body map[string]any
	if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
		t.Fatal(err)
	}
	dish := body["dishes"].([]any)[0].(map[string]any)
	if dish["placeId"] != "piaui" || dish["priceApprox"] != nil || len(dish["tags"].([]any)) != 0 || body["lists"] == nil {
		t.Fatalf("formato inesperado: %s", rec.Body.String())
	}
}

func TestCatalogErrorUsesApiErrorShape(t *testing.T) {
	rec := serve(t, fakeReader{err: errors.New("banco fora")})
	if rec.Code != http.StatusInternalServerError || rec.Body.String() != "{\"code\":\"internal\",\"message\":\"erro interno\"}\n" {
		t.Fatalf("resposta inesperada: %d %s", rec.Code, rec.Body.String())
	}
}
