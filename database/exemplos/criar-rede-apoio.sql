-- Cadastra voluntárias da rede de apoio (PostgreSQL / Neon).
-- Troque os dados de exemplo pelos reais antes de abrir o site para o público.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO rede_apoio
  (nome, telefone, email, senha, distancia, disponibilidade, pode_ajudar_com, ativo, foto, horarios_disponiveis)
VALUES
  ('Carla Voluntária', '(19) 99999-1001', 'carla@exemplo.com',
   crypt('Teste12345', gen_salt('bf', 10)),          -- senha de acesso ao painel da rede de apoio
   'Rua das Flores, 120, Cambuí, Campinas - SP',     -- endereço (o mapa usa este texto)
   'Segunda a sexta, no período da tarde',
   'Companhia nas primeiras semanas, apoio com amamentação e ajuda com tarefas da casa',
   1, 'usuario.png',
   '["14:00","15:00","16:00","17:00"]'),             -- horários que ela oferece para atendimento
  ('Marina Apoio', '(19) 99999-1002', 'marina@exemplo.com',
   crypt('Teste12345', gen_salt('bf', 10)),
   'Av. Exemplo, 450, Taquaral, Campinas - SP',
   'Terças, quintas e sábados',
   'Escuta acolhedora, orientação sobre rotina do bebê e acompanhamento a consultas',
   1, 'usuario.png',
   '["09:00","10:00","11:00"]')
ON CONFLICT (email) DO NOTHING;

-- Opcional: posição no mapa (rode database/migracao-rede-apoio.sql antes).
-- UPDATE rede_apoio SET latitude = -22.8987, longitude = -47.0540 WHERE email = 'carla@exemplo.com';
