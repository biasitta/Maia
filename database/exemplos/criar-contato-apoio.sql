-- Cadastra um contato de apoio para uma usuária que JÁ tem conta (PostgreSQL / Neon).
-- O contato entra pelo perfil "Contato de Apoio" com o e-mail dele + a chave de 10 dígitos,
-- que o próprio banco gera (trigger gerar_chave_acesso). O acesso é somente leitura.
INSERT INTO contato_apoio
  (usuario_id_usuario, nome, telefone, email, parentesco, chave_acesso)
SELECT u.id_usuario,
       'João Souza',                -- nome do contato
       '(19) 98888-7777',           -- telefone do contato
       'joao@exemplo.com',          -- e-mail com que o contato vai entrar (use minúsculas)
       'Esposo',                    -- parentesco
       '0000000000'                 -- valor provisório: o trigger troca por uma chave única
  FROM usuario u
 WHERE u.email = 'EMAIL_DA_USUARIA'  -- e-mail da usuária que será acompanhada
RETURNING nome, email, chave_acesso;

-- Se nenhuma linha voltar, o e-mail da usuária não existe. Para ver as chaves já criadas:
-- SELECT c.nome, c.email, c.chave_acesso, u.email AS usuaria
--   FROM contato_apoio c JOIN usuario u ON u.id_usuario = c.usuario_id_usuario;
