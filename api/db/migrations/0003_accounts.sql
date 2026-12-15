-- Conta: e-mail e senha de cada pessoa, e os refresh tokens das sessões abertas.
-- O papel da API grava as linhas de quem está na requisição, mas não lê nenhuma das duas tabelas direto: antes do
-- login não há usuário para o RLS conferir, então a leitura passa pelas duas funções abaixo, que só devolvem o mínimo.

CREATE TABLE credentials (
  user_id        uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  email          text NOT NULL UNIQUE CHECK (email = lower(btrim(email)) AND email <> ''),
  password_hash  text NOT NULL,
  created_at     timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE refresh_tokens (
  token_hash  bytea PRIMARY KEY, -- SHA-256: o token em si nunca vai para o banco
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX refresh_tokens_user_idx ON refresh_tokens (user_id);

ALTER TABLE credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE refresh_tokens ENABLE ROW LEVEL SECURITY;
CREATE POLICY credentials_self ON credentials FOR INSERT WITH CHECK (user_id = current_app_user());
CREATE POLICY refresh_tokens_self ON refresh_tokens FOR INSERT WITH CHECK (user_id = current_app_user());
GRANT INSERT ON credentials, refresh_tokens TO concital_app;

-- A conta de um e-mail, para conferir a senha.
CREATE FUNCTION credential_by_email(wanted text) RETURNS TABLE (user_id uuid, password_hash text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT c.user_id, c.password_hash FROM credentials c WHERE c.email = lower(btrim(wanted))
$$;

-- Gasta um refresh token: vale uma vez só. Devolve de quem era, ou nada se não existe ou venceu.
CREATE FUNCTION take_refresh_token(wanted bytea) RETURNS SETOF uuid
LANGUAGE sql VOLATILE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  DELETE FROM refresh_tokens WHERE token_hash = wanted AND expires_at > now() RETURNING user_id
$$;

REVOKE ALL ON FUNCTION credential_by_email(text), take_refresh_token(bytea) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION credential_by_email(text), take_refresh_token(bytea) TO concital_app;
