-- Guarda a hora em que cada registro do diário foi feito (horário de Brasília).
ALTER TABLE diario_emocional ADD COLUMN IF NOT EXISTS hora_registro TIME NULL;
