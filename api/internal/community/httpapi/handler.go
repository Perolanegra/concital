// Package httpapi é a interface HTTP da comunidade. Todas as rotas pedem login.
package httpapi

import (
	"errors"
	"net/http"

	"github.com/Perolanegra/concital/api/internal/community/app"
	"github.com/Perolanegra/concital/api/internal/community/domain"
	"github.com/Perolanegra/concital/api/internal/platform/httpx"
)

// refDTO: um cadastro que existe (id) ou um novo (name).
type refDTO struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// NewReportDTO é o relato enviado pelo app.
type NewReportDTO struct {
	Place refDTO `json:"place"`
	// Kind: food, service ou custom.
	Kind string `json:"kind"`
	// Dish só quando Kind é food.
	Dish *refDTO `json:"dish"`
	// Neighborhood: onde foi a experiência; opcional.
	Neighborhood string `json:"neighborhood"`
	Text         string `json:"text"`
	Rating       int    `json:"rating"`
	PriceCents   *int   `json:"priceCents"`
	// Confirmed: a pessoa já viu os parecidos e quer criar mesmo assim.
	Confirmed bool `json:"confirmed"`
}

// PublishedDTO diz onde o relato ficou.
type PublishedDTO struct {
	ID      string  `json:"id"`
	PlaceID string  `json:"placeId"`
	DishID  *string `json:"dishId"`
}

// MatchDTO é um cadastro parecido.
type MatchDTO struct {
	ID           string  `json:"id"`
	Name         string  `json:"name"`
	Neighborhood *string `json:"neighborhood"`
}

// SimilarDTO é o erro 409 que pede confirmação.
type SimilarDTO struct {
	httpx.ErrorBody
	Places []MatchDTO `json:"places"`
	Dishes []MatchDTO `json:"dishes"`
}

// Handler expõe os casos de uso.
type Handler struct {
	service *app.Service
}

// NewHandler recebe o caso de uso por construtor.
func NewHandler(service *app.Service) *Handler { return &Handler{service: service} }

// Routes registra as rotas; wrap aplica a transação por requisição.
func (h *Handler) Routes(mux *http.ServeMux, wrap func(http.Handler) http.Handler) {
	mux.Handle("POST /api/v1/reports", wrap(httpx.RequireUser(h.publish)))
	mux.Handle("PUT /api/v1/reports/{id}/star", wrap(httpx.RequireUser(h.star(true))))
	mux.Handle("DELETE /api/v1/reports/{id}/star", wrap(httpx.RequireUser(h.star(false))))
}

func (h *Handler) publish(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.ReadJSON[NewReportDTO](w, r)
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	props := domain.DraftProps{PlaceID: in.Place.ID, PlaceName: in.Place.Name, Neighborhood: in.Neighborhood, Kind: domain.Kind(in.Kind),
		Text: in.Text, Rating: in.Rating, PriceCents: in.PriceCents}
	if in.Dish != nil {
		props.DishID, props.DishName = in.Dish.ID, in.Dish.Name
	}
	draft, err := domain.NewDraft(props)
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	out, err := h.service.Publish(r.Context(), httpx.UserID(r.Context()), draft, in.Confirmed)
	if similar, ok := errors.AsType[*domain.SimilarError](err); ok {
		httpx.WriteJSON(w, http.StatusConflict, SimilarDTO{ErrorBody: httpx.ErrorBody{Code: "similar", Message: similar.Error()},
			Places: toMatches(similar.Places), Dishes: toMatches(similar.Dishes)})
		return
	}
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	httpx.WriteJSON(w, http.StatusCreated, PublishedDTO{ID: out.ReportID, PlaceID: out.PlaceID, DishID: out.DishID})
}

func (h *Handler) star(on bool) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if err := h.service.SetStar(r.Context(), httpx.UserID(r.Context()), r.PathValue("id"), on); err != nil {
			httpx.WriteError(w, err)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	}
}

func toMatches(matches []domain.Match) []MatchDTO {
	out := make([]MatchDTO, 0, len(matches))
	for _, m := range matches {
		out = append(out, MatchDTO{ID: m.ID, Name: m.Name, Neighborhood: m.Neighborhood})
	}
	return out
}
