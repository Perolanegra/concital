// Package httpapi é a interface HTTP da conta.
package httpapi

import (
	"net/http"

	"github.com/Perolanegra/concital/api/internal/identity/app"
	"github.com/Perolanegra/concital/api/internal/platform/httpx"
)

type registerDTO struct {
	Name     string `json:"name"`
	Email    string `json:"email"`
	Password string `json:"password"`
}

type loginDTO struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

type refreshDTO struct {
	RefreshToken string `json:"refreshToken"`
}

type userDTO struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// SessionDTO é a resposta de quem entrou.
type SessionDTO struct {
	AccessToken  string  `json:"accessToken"`
	RefreshToken string  `json:"refreshToken"`
	User         userDTO `json:"user"`
}

// Handler expõe os casos de uso da conta.
type Handler struct {
	service *app.Service
}

// NewHandler recebe o caso de uso por construtor.
func NewHandler(service *app.Service) *Handler { return &Handler{service: service} }

// Routes registra as rotas; wrap aplica a transação por requisição.
func (h *Handler) Routes(mux *http.ServeMux, wrap func(http.Handler) http.Handler) {
	mux.Handle("POST /api/v1/auth/register", wrap(http.HandlerFunc(h.register)))
	mux.Handle("POST /api/v1/auth/login", wrap(http.HandlerFunc(h.login)))
	mux.Handle("POST /api/v1/auth/refresh", wrap(http.HandlerFunc(h.refresh)))
	mux.Handle("POST /api/v1/auth/logout", wrap(http.HandlerFunc(h.logout)))
}

func (h *Handler) register(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.ReadJSON[registerDTO](w, r)
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	s, err := h.service.Register(r.Context(), in.Name, in.Email, in.Password)
	respond(w, http.StatusCreated, s, err)
}

func (h *Handler) login(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.ReadJSON[loginDTO](w, r)
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	s, err := h.service.Login(r.Context(), in.Email, in.Password)
	respond(w, http.StatusOK, s, err)
}

func (h *Handler) refresh(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.ReadJSON[refreshDTO](w, r)
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	s, err := h.service.Refresh(r.Context(), in.RefreshToken)
	respond(w, http.StatusOK, s, err)
}

func (h *Handler) logout(w http.ResponseWriter, r *http.Request) {
	in, err := httpx.ReadJSON[refreshDTO](w, r)
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	h.service.Logout(r.Context(), in.RefreshToken)
	w.WriteHeader(http.StatusNoContent)
}

func respond(w http.ResponseWriter, status int, s app.Session, err error) {
	if err != nil {
		httpx.WriteError(w, err)
		return
	}
	httpx.WriteJSON(w, status, SessionDTO{AccessToken: s.Access, RefreshToken: s.Refresh, User: userDTO{ID: s.User.ID(), Name: s.User.Name()}})
}
