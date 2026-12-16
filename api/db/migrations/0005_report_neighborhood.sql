-- O bairro é da experiência: fica no relato, porque um mesmo lugar pode ter mais de um endereço. O de places continua
-- valendo para o relato que não diz o seu.
ALTER TABLE reports ADD COLUMN neighborhood text CHECK (btrim(neighborhood) <> '');
GRANT INSERT (neighborhood) ON reports TO concital_app;
