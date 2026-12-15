-- Papel que a API usa em tempo de execução: sem privilégio de dono, então o RLS vale para ele.
-- Roda uma vez, como superusuário, antes das migrações (o mesmo modelo do DepiRoll).
-- A senha de desenvolvimento é trocada em produção (ALTER ROLE concital_app PASSWORD ...).
DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'concital_app') THEN
    CREATE ROLE concital_app LOGIN PASSWORD 'concital_app_dev';
  END IF;
END
$$;
