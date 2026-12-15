-- A comunidade alimenta o catálogo: quem está logado publica relatos, e o primeiro relato de um lugar ou de um prato
-- cria o cadastro. Tudo aparece na hora; a equipe pode ocultar depois (hidden_at, como dono do banco).

CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Nome para comparar: sem acento e em minúsculas.
CREATE FUNCTION plain_name(name text) RETURNS text
LANGUAGE sql STABLE AS $$ SELECT lower(unaccent(btrim(name))) $$;

ALTER TABLE places
  ADD COLUMN created_by uuid REFERENCES users (id) ON DELETE SET NULL, -- null: veio da equipe
  ADD COLUMN hidden_at timestamptz;

ALTER TABLE dishes
  ADD COLUMN created_by uuid REFERENCES users (id) ON DELETE SET NULL,
  ADD COLUMN hidden_at timestamptz,
  ADD CONSTRAINT dishes_id_place_key UNIQUE (id, place_id);

-- O relato é sempre de um lugar; o prato é opcional.
ALTER TABLE reports ADD COLUMN place_id text;
UPDATE reports r SET place_id = d.place_id FROM dishes d WHERE d.id = r.dish_id;
ALTER TABLE reports
  ALTER COLUMN place_id SET NOT NULL,
  ALTER COLUMN dish_id DROP NOT NULL,
  ADD COLUMN rating smallint CHECK (rating BETWEEN 1 AND 5), -- a nota de quem escreveu; a semente não tem
  ADD COLUMN price_cents integer CHECK (price_cents > 0),
  ADD COLUMN hidden_at timestamptz,
  ADD CONSTRAINT reports_place_fk FOREIGN KEY (place_id) REFERENCES places (id) ON DELETE CASCADE,
  -- O prato do relato é mesmo daquele lugar.
  ADD CONSTRAINT reports_dish_place_fk FOREIGN KEY (dish_id, place_id) REFERENCES dishes (id, place_id) ON UPDATE CASCADE ON DELETE CASCADE,
  ADD CONSTRAINT reports_price_needs_dish CHECK (price_cents IS NULL OR dish_id IS NOT NULL);
CREATE INDEX reports_place_idx ON reports (place_id);

-- A estrela que uma pessoa dá ao relato de outra. O total fica em reports.stars, mantido pelo gatilho: cada um só
-- enxerga as próprias estrelas.
CREATE TABLE report_stars (
  report_id   text NOT NULL REFERENCES reports (id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (report_id, user_id)
);

CREATE FUNCTION count_report_star() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE reports SET stars = stars + 1 WHERE id = NEW.report_id;
  ELSE
    UPDATE reports SET stars = stars - 1 WHERE id = OLD.report_id;
  END IF;
  RETURN NULL;
END
$$;
CREATE TRIGGER report_stars_count AFTER INSERT OR DELETE ON report_stars FOR EACH ROW EXECUTE FUNCTION count_report_star();

-- Leitura: o que a equipe ocultou some, com tudo o que depende dele (as subconsultas também passam pelo RLS).
DROP POLICY places_read ON places;
DROP POLICY dishes_read ON dishes;
DROP POLICY reports_read ON reports;
DROP POLICY list_dishes_read ON list_dishes;
CREATE POLICY places_read ON places FOR SELECT USING (hidden_at IS NULL);
CREATE POLICY dishes_read ON dishes FOR SELECT
  USING (hidden_at IS NULL AND EXISTS (SELECT FROM places p WHERE p.id = place_id));
CREATE POLICY reports_read ON reports FOR SELECT
  USING (hidden_at IS NULL AND EXISTS (SELECT FROM places p WHERE p.id = place_id)
    AND (dish_id IS NULL OR EXISTS (SELECT FROM dishes d WHERE d.id = dish_id)));
CREATE POLICY list_dishes_read ON list_dishes FOR SELECT USING (EXISTS (SELECT FROM dishes d WHERE d.id = dish_id));

-- Escrita: só em nome de quem está na requisição, e só nas colunas que a pessoa informa.
CREATE POLICY places_create ON places FOR INSERT WITH CHECK (created_by = current_app_user());
CREATE POLICY dishes_create ON dishes FOR INSERT WITH CHECK (created_by = current_app_user());
CREATE POLICY reports_create ON reports FOR INSERT WITH CHECK (user_id = current_app_user());
GRANT INSERT (id, name, neighborhood, created_by) ON places TO concital_app;
GRANT INSERT (id, place_id, name, created_by) ON dishes TO concital_app;
GRANT INSERT (id, place_id, dish_id, user_id, author_name, body, rating, price_cents) ON reports TO concital_app;

ALTER TABLE report_stars ENABLE ROW LEVEL SECURITY;
CREATE POLICY report_stars_self ON report_stars USING (user_id = current_app_user()) WITH CHECK (user_id = current_app_user());
GRANT SELECT, INSERT, DELETE ON report_stars TO concital_app;
