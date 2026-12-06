# Maia

Plataforma web para gestantes e puérperas: diário emocional, consultas, telemedicina e rede de apoio.

## Tecnologias
Node.js (ESM) + Express 5, PostgreSQL/Neon (`pg`), sessões (`express-session`), front-end HTML/CSS/JS sem build.

## Como rodar
```bash
npm install
cp .env.example .env   # preencha DB_*, SESSION_SECRET, GEMINI_API_KEY
npm start              # http://localhost:3000
npm test               # testes unitários (node:test)
npm run lint
```

## Banco de dados
PostgreSQL (Neon). Execute o script de criação das tabelas no SQL Editor do Neon e preencha
`DATABASE_URL` no `.env`. `config/banco.js` expõe `execute()` no formato do `mysql2` e
`config/traducao-sql.js` converte `?` em `$1`, `DATE_FORMAT` em `TO_CHAR` e `LIKE` em `ILIKE`,
então os controllers antigos seguem funcionando. Em código novo, prefira SQL já em PostgreSQL.
A chave de acesso do contato de apoio é gerada por trigger no banco.

Sessões de login ficam na tabela `sessao_web` (criada automaticamente; ver `database/migracao-sessoes.sql`).
Isso é necessário em hospedagem serverless (Vercel), onde a memória não é compartilhada entre requisições.

## Variáveis de ambiente
Ver `.env.example`. O servidor não inicia sem `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`;
em produção `SESSION_SECRET` também é obrigatório. **Nenhuma credencial fica no código.**

- E-mail (código de verificação): `EMAIL_USER` e `EMAIL_PASSWORD` (senha de app do Gmail).
- Login com Google: `GOOGLE_CLIENT_ID`. Sem ele, o botão aparece mas avisa que está indisponível.
- O reenvio de código tem intervalo de 60s e a verificação limita 5 tentativas por 15 min.

## Perfis e permissões
| Perfil | Valor | Escrita |
|---|---|---|
| Usuária | `usuario` | sim |
| Profissional | `profissional` | sim |
| Rede de apoio | `rede_apoio` | sim |
| Contato de apoio | `contato_apoio` | **não (somente leitura)** |

O contato de apoio herda o e-mail da usuária na sessão. Por isso `middleware/permissoes.js`
bloqueia globalmente POST/PUT/PATCH/DELETE (HTTP 403) para esse perfil, independentemente da tela.

## Identidade visual
Paleta marrom/creme (`public/styles/tokens.css`): marrom `#7e5539`, creme `#fffaf6`, fundo em degradê
`#f4eae0` a `#e6ccb3`. O alto contraste (`themes.css`) é ativado em Meu Perfil e salvo no navegador.
Telas internas usam `styles/app.css` (casca) sobre o CSS legado de cada página.

## Estrutura
```
config/        ambiente.js (env), banco.js (PostgreSQL), traducao-sql.js, email.js
constants/     perfis.js, telemedicina.js
controller/ rotas/ model/ middleware/ services/   back-end (Express)
database/      migrações SQL (rode no Neon)
tools/         criar-profissional.js
public/
  styles/      tokens, themes (alto contraste), reset, base, utilities, componentes, app (casca), paginas
  scripts/
    constants/ ui/ services/ utils/      base compartilhada (toast, modal, ícones, http, modo-leitura)
    layout/    app-shell.js              cabeçalho com navegação, rodapé, chat
    features/  telemedicina/ agendamento/ profissionais/ rede-apoio/ diario/ mural/ perfil/
    pages/     um arquivo por tela (só orquestra as features)
  js/ style/   código legado restante (dashboard e painéis do profissional e da rede de apoio)
tests/         node --test
```
Regra: uma feature só importa de outra pela interface pública (`features/profissionais/index.js`).

## Diário e acompanhamento
O diário grava a data e a hora (horário de Brasília) de cada registro (`database/migracao-diario-hora.sql`; sem a coluna
`hora_registro` o diário continua funcionando, só sem a hora). Só os registros do dia atual podem ser criados ou
editados; dias anteriores e futuros são somente leitura, também no servidor.
Depois de cada registro, `features/diario/acompanhamento.js` decide se o assistente deve puxar conversa:
humor difícil (tristeza, solidão, ansiedade etc.), três registros difíceis em cinco dias, ou frases de risco no texto
(com orientação ao CVV 188 e ao SAMU 192). Não faz diagnóstico; só reage ao que a pessoa registrou.

## Avaliações das consultas
Depois que a consulta acontece (ou é marcada como Realizada), a usuária pode avaliar de 1 a 5 e deixar um comentário
(`POST /cliente/avaliacao`, uma avaliação por consulta, tabela `avaliacao_consulta` em `database/migracao-avaliacoes.sql`).
A média recalcula `profissional.avaliacao`, aparece nos cartões e no "Saiba mais" (comentários sem identificar a autora)
e o próprio profissional vê tudo na aba "Avaliações" do painel. Sem a tabela, o sistema funciona sem avaliações.

## Mapa
A busca de hospitais, unidades de saúde e serviços sociais passa por `GET /dados/locais` (servidor -> Overpass, com dois
servidores públicos de reserva e cache de 10 minutos), para não depender do navegador da usuária.

## Telas e perfis
- **Usuária:** painel, agendamentos, diário, mural, profissionais, rede de apoio (mapa), telemedicina, perfil.
- **Contato de apoio:** painel, diário, mural e perfil em modo **somente leitura**. O bloqueio real é do servidor
  (`middleware/permissoes.js`); `data-edita` + `aplicarModoLeitura()` só ajustam a tela.
- **Profissional / Rede de apoio:** painéis próprios com a mesma barra de navegação.

## Rede de apoio e mapa
Mapa Leaflet + OpenStreetMap. Os serviços (hospitais, unidades de saúde, saúde mental, assistência social) vêm do
Overpass API em torno do ponto buscado (endereço, geolocalização ou Campinas). As voluntárias vêm de `/dados/rede-apoio`;
sem coordenadas no banco o mapa não as marca, mas o cartão aparece (opcional: `database/migracao-rede-apoio.sql`).

## Telemedicina
Usuária e profissional entram na **mesma sala**, identificada pelo id da consulta (`agendamento`).
A chamada é WebRTC 1:1; a sinalização e o chat passam por `/sala-video` e ficam na tabela
`sala_sinal` (rode `database/migracao-telemedicina.sql` no Neon). Foi feita por polling HTTP porque o
deploy serverless não mantém WebSocket. Sem servidor TURN, ~10-20% das redes (4G/corporativas)
podem não conectar: configure `TURN_URL`, `TURN_USERNAME` e `TURN_CREDENTIAL` (ex.: plano gratuito do Metered).
Código: `public/scripts/features/telemedicina/`. Só usuária e profissional da consulta acessam a sala.

## Cadastro de profissionais
Não há tela pública de cadastro (por segurança). Use o terminal, com o `.env` preenchido:
```bash
node tools/criar-profissional.js --nome="Dra. Ana" --email=ana@clinica.com --senha=Senha1234 \
  --registro="CRP 06/12345" --especialidade="Psicologia"
node tools/criar-profissional.js --redefinir-senha --email=ana@clinica.com --senha=NovaSenha1
```
A senha é gravada com hash. Profissionais inseridos direto por SQL com senha em texto puro ainda
conseguem entrar, e a senha é convertida em hash no primeiro login.

## Telas internas
Cada página interna carrega `scripts/pages/app.js`, que monta cabeçalho com navegação (incluindo
**Assistente** e **Sair**), rodapé e o chat. Itens por perfil em `scripts/constants/navegacao.js`.
O chat usa `POST /dados/chatbot`: a chave da IA fica só no servidor.

## Decisões
- Design system em variáveis CSS; alto contraste via `data-tema="alto-contraste"` + `prefers-contrast`.
- Textos, perfis e links em `scripts/constants/` (manutenção e tradução).
- Feedback único via `ui/toast.js` (`aria-live`); modal único com focus trap (`ui/modal.js`).
- Preferência de tema em `localStorage` (não sensível). Dados pessoais nunca.

## Atualizando um projeto já publicado
Se você copiou esta versão por cima da antiga, **apague os arquivos que foram removidos** (copiar por cima não apaga):
`api/` (pasta inteira, agora é `rotas/`), `public/index.html`, `public/js/` (acessibilidade.js, script.js, agendamento.js,
diario.js, mural.js, perfil.js, profissionais.js, redeapoio.js, telemedicina.js, dashboard.js, dashboard-contato-apoio.js,
apoio-readonly.js, humor-icones.js, verificacao.js, cadastro.js, login*.js) e os CSS antigos em `public/style/` dessas telas.
O mais seguro é substituir a pasta inteira e manter só o `.env`.
Na Vercel, uma pasta `api/` na raiz vira funções próprias e causa 404 em `/api/...`; por isso os dados agora usam `/dados/...`.

## Contribuição
Conventional Commits (`feat:`, `fix:`, `refactor:`, `docs:`); rode `npm run lint && npm test` antes do PR.
