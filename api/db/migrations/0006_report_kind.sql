-- O tipo da experiência, que a pessoa escolhe ao contar: gastronômica (food, sempre com o prato), serviço (service) ou
-- personalizada (custom). Null nos relatos da semente e nos de antes desta escolha.
ALTER TABLE reports
  ADD COLUMN kind text CHECK (kind IN ('food', 'service', 'custom')),
  ADD CONSTRAINT reports_dish_is_food CHECK (kind IS NULL OR (kind = 'food') = (dish_id IS NOT NULL));
GRANT INSERT (kind) ON reports TO concital_app;
