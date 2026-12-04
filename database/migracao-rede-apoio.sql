-- Opcional: coordenadas das voluntárias para o mapa (evita geocodificar o endereço a cada acesso).
ALTER TABLE rede_apoio ADD COLUMN IF NOT EXISTS latitude  DECIMAL(9,6) NULL;
ALTER TABLE rede_apoio ADD COLUMN IF NOT EXISTS longitude DECIMAL(9,6) NULL;
