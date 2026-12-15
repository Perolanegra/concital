-- Catálogo de Salvador: Lugar, Prato, Relato, Lista (modelo de dados do plano).
-- Leitura pública; escrita só pelo dono do banco (migrações e importação).

CREATE TABLE places (
  id            text PRIMARY KEY,
  name          text NOT NULL CHECK (btrim(name) <> ''),
  aliases       text[] NOT NULL DEFAULT '{}',
  neighborhood  text,
  address       text,
  payment       text,
  good_to_know  text,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);

-- Texto de busca do prato (nome + tags). Coluna gerada exige função imutável, e array_to_string não é
-- marcada assim; com o dicionário fixo, o resultado só depende dos argumentos.
CREATE FUNCTION dish_search(name text, tags text[]) RETURNS tsvector
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT to_tsvector('portuguese'::regconfig, name || ' ' || array_to_string(tags, ' '))
$$;

CREATE TABLE dishes (
  id            text PRIMARY KEY,
  place_id      text NOT NULL REFERENCES places (id) ON DELETE CASCADE,
  name          text NOT NULL CHECK (btrim(name) <> ''),
  signature     boolean NOT NULL DEFAULT false,
  price_approx  text,
  portion       text,
  tags          text[] NOT NULL DEFAULT '{}',
  position      integer NOT NULL DEFAULT 0, -- ordem do catálogo
  search        tsvector GENERATED ALWAYS AS (dish_search(name, tags)) STORED,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX dishes_place_idx ON dishes (place_id);
CREATE INDEX dishes_search_idx ON dishes USING gin (search);

-- Relatos: os da equipe (semente) não têm usuário; os da comunidade (Fase 5) têm.
CREATE TABLE reports (
  id           text PRIMARY KEY,
  dish_id      text NOT NULL REFERENCES dishes (id) ON DELETE CASCADE,
  user_id      uuid, -- FK em 0002 (usuários)
  author_name  text NOT NULL CHECK (btrim(author_name) <> ''),
  body         text NOT NULL CHECK (btrim(body) <> ''),
  stars        integer NOT NULL DEFAULT 0 CHECK (stars >= 0),
  occasion     text,
  company      text,
  spent_per_person text,
  search       tsvector GENERATED ALWAYS AS (to_tsvector('portuguese', body)) STORED,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX reports_dish_idx ON reports (dish_id);
CREATE INDEX reports_search_idx ON reports USING gin (search);

CREATE TABLE lists (
  id           text PRIMARY KEY,
  name         text NOT NULL CHECK (btrim(name) <> ''),
  description  text,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE list_dishes (
  list_id   text NOT NULL REFERENCES lists (id) ON DELETE CASCADE,
  dish_id   text NOT NULL REFERENCES dishes (id) ON DELETE CASCADE,
  position  integer NOT NULL DEFAULT 0,
  PRIMARY KEY (list_id, dish_id)
);
CREATE INDEX list_dishes_dish_idx ON list_dishes (dish_id);

-- RLS: o catálogo é público para leitura; o papel da API não escreve nele.
ALTER TABLE places ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE list_dishes ENABLE ROW LEVEL SECURITY;

CREATE POLICY places_read ON places FOR SELECT USING (true);
CREATE POLICY dishes_read ON dishes FOR SELECT USING (true);
CREATE POLICY reports_read ON reports FOR SELECT USING (true);
CREATE POLICY lists_read ON lists FOR SELECT USING (true);
CREATE POLICY list_dishes_read ON list_dishes FOR SELECT USING (true);

GRANT SELECT ON places, dishes, reports, lists, list_dishes TO concital_app;
