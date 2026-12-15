-- Usuário (respostas do quiz) e Interação (salvou, foi, gostou, não gostou).
-- Cada pessoa só vê e mexe no que é dela: a API grava o usuário em `SET LOCAL app.current_user`
-- a cada requisição, e as políticas leem isso.

-- O usuário da requisição atual (null quando não há login).
CREATE FUNCTION current_app_user() RETURNS uuid
LANGUAGE sql STABLE AS $$
  SELECT nullif(current_setting('app.current_user', true), '')::uuid
$$;

CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name   text NOT NULL CHECK (btrim(display_name) <> ''),
  -- Respostas do quiz de entrada.
  budget         text,
  neighborhoods  text[] NOT NULL DEFAULT '{}',
  occasions      text[] NOT NULL DEFAULT '{}',
  avoids         text[] NOT NULL DEFAULT '{}',
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE reports ADD CONSTRAINT reports_user_fk FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE SET NULL;

CREATE TYPE interaction_kind AS ENUM ('saved', 'went', 'liked', 'disliked');

CREATE TABLE interactions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  dish_id     text NOT NULL REFERENCES dishes (id) ON DELETE CASCADE,
  kind        interaction_kind NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, dish_id, kind)
);
CREATE INDEX interactions_user_idx ON interactions (user_id, created_at DESC);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY users_self ON users USING (id = current_app_user()) WITH CHECK (id = current_app_user());
CREATE POLICY interactions_self ON interactions USING (user_id = current_app_user()) WITH CHECK (user_id = current_app_user());

GRANT SELECT, INSERT, UPDATE ON users TO concital_app;
GRANT SELECT, INSERT, DELETE ON interactions TO concital_app;
