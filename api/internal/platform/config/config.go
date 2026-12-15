// Package config lê a configuração do ambiente.
package config

import (
	"errors"
	"os"
)

// Config da API.
type Config struct {
	// DatabaseURL conecta com o papel concital_app (sem privilégio de dono: o RLS vale).
	DatabaseURL string
	Port        string
}

// Load lê DATABASE_URL (obrigatória) e PORT (padrão 8080).
func Load() (Config, error) {
	c := Config{DatabaseURL: os.Getenv("DATABASE_URL"), Port: os.Getenv("PORT")}
	if c.DatabaseURL == "" {
		return Config{}, errors.New("DATABASE_URL não definida")
	}
	if c.Port == "" {
		c.Port = "8080"
	}
	return c, nil
}
