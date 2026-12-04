-- Sessões de login (connect-pg-simple). O servidor cria esta tabela sozinho;
-- rode manualmente só se o usuário do banco não tiver permissão de CREATE.
CREATE TABLE IF NOT EXISTS sessao_web (
  sid    VARCHAR      NOT NULL PRIMARY KEY,
  sess   JSON         NOT NULL,
  expire TIMESTAMP(6) NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sessao_web_expire ON sessao_web (expire);
