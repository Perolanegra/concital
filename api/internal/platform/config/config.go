// Package config lê a configuração do ambiente.
package config

import (
	"errors"
	"os"
	"strings"
)

// Config da API.
type Config struct {
	// DatabaseURL conecta com o papel concital_app (sem privilégio de dono: o RLS vale).
	DatabaseURL string
	Port        string
	// JWTSecret assina os access tokens.
	JWTSecret string
	// CORSOrigins são os endereços do app que podem chamar a API de outro domínio.
	CORSOrigins []string
}

// minSecret: o HS256 pede uma chave de pelo menos 32 bytes.
const minSecret = 32

// Load lê DATABASE_URL e JWT_SECRET (obrigatórias), PORT (padrão 8080) e CORS_ORIGINS (separadas por vírgula).
func Load() (Config, error) {
	c := Config{DatabaseURL: os.Getenv("DATABASE_URL"), Port: os.Getenv("PORT"), JWTSecret: os.Getenv("JWT_SECRET")}
	for origin := range strings.SplitSeq(os.Getenv("CORS_ORIGINS"), ",") {
		if origin = strings.TrimSpace(origin); origin != "" {
			c.CORSOrigins = append(c.CORSOrigins, origin)
		}
	}
	if c.DatabaseURL == "" {
		return Config{}, errors.New("DATABASE_URL não definida")
	}
	if len(c.JWTSecret) < minSecret {
		return Config{}, errors.New("JWT_SECRET ausente ou com menos de 32 caracteres")
	}
	if c.Port == "" {
		c.Port = "8080"
	}
	return c, nil
}
