
import express from "express";
import path from "path";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { poolPg } from "./config/banco.js";
import { fileURLToPath } from "url";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ===================== IMPORTAÇÕES =====================

import { ambiente } from "./config/ambiente.js";
import { bloquearEscritaContatoApoio } from "./middleware/permissoes.js";

import rotasCliente from "./rotas/clienteRotas.js";
import rotasTelemedicina from "./rotas/telemedicinaRotas.js";
import profissionalRotas from "./rotas/ProfissionalRotas.js";
import redeApoioRotas from "./rotas/redeApoioRotas.js";
import diarioRotas from "./rotas/diarioRotas.js";
import muralRotas from "./rotas/muralRotas.js";

// ===================== CONFIGURAÇÕES =====================

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const backend = express();

const PORT = ambiente.porta;
const producao = ambiente.isProducao;

// ===================== CONFIGURAÇÃO DO GEMINI =====================

const apiKey = ambiente.geminiApiKey;

let genAI = null;

if (apiKey) {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn("GEMINI_API_KEY não configurada: o chatbot ficará indisponível.");
}

// ===================== MIDDLEWARES =====================

backend.use(express.json({ limit: "10mb" }));
backend.use(express.urlencoded({ extended: true }));

// Necessário quando a aplicação está atrás do proxy da Vercel.
if (producao) {
  backend.set("trust proxy", 1);
}

// ===================== SESSÃO =====================

// Na Vercel cada requisição pode cair em uma instância diferente; sessão em memória se perderia.
// Por isso as sessões ficam no PostgreSQL (tabela criada automaticamente na primeira execução).
const ArmazenamentoSessao = connectPgSimple(session);

backend.use(
  session({
    store: new ArmazenamentoSessao({ pool: poolPg, tableName: "sessao_web", createTableIfMissing: true }),
    name: "maia.sid",
    secret: ambiente.sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60 * 4,
      httpOnly: true,
      secure: producao,
      sameSite: "lax"
    }
  })
);

// ===================== ARQUIVOS PÚBLICOS =====================

// index:false garante que um index.html antigo esquecido em public/ nunca sobreponha a rota "/".
backend.use(express.static(path.join(__dirname, "public"), { index: false }));


// ===================== PROTEÇÃO DE LOGIN =====================

function exigirLogin(req, res, next) {
  if (req.session && req.session.usuarioEmail) {
    return next();
  }

  return res.redirect("/login");
}

// Configuração pública (o client id do Google não é segredo).
backend.get("/config-publica", (req, res) => {
  res.json({ googleClientId: ambiente.googleClientId });
});

// ===================== PERMISSÕES POR PERFIL =====================

// Contato de apoio é somente leitura: bloqueia POST/PUT/PATCH/DELETE.
backend.use(bloquearEscritaContatoApoio);

// ===================== ROTAS DAS APIs =====================

// Clientes
backend.use("/cliente", rotasCliente);
backend.use("/usuario", rotasCliente);

// Profissionais
backend.use("/profissional", profissionalRotas);
backend.use("/dados/profissionais", profissionalRotas);
backend.use("/sala-video", rotasTelemedicina);

// Rede de apoio
backend.use("/dados", redeApoioRotas);
backend.use("/rede-apoio", redeApoioRotas);

// Diário emocional
backend.use("/diario", diarioRotas);

// Mural
backend.use("/dados/mural", muralRotas);

// ===================== CHATBOT COM IA =====================

backend.post("/dados/chatbot", async (req, res) => {
  try {
    const { mensagem, profissional, especialidade, contexto } = req.body;

    if (!mensagem) {
      return res.status(400).json({
        error: "A mensagem é obrigatória."
      });
    }

    if (!genAI) {
      return res.status(503).json({
        resposta: "O serviço de inteligência artificial está temporariamente indisponível."
      });
    }

    const TAMANHO_MAXIMO_CONTEXTO = 400;
    const contextoSeguro = String(contexto || "").slice(0, TAMANHO_MAXIMO_CONTEXTO);

    const nomeProf =
      profissional || "Profissional de Saúde Maia Care";

    const espProf =
      especialidade || "Saúde Materno-Infantil";

    const systemInstruction = `Você é ${nomeProf}, especialista em ${espProf} da plataforma de telemedicina Maia Care.

Você está conversando diretamente com uma paciente ou familiar pelo chat da plataforma.

Diretrizes:
- Responda em Português do Brasil.
- Utilize tom acolhedor, empático, seguro e profissional.
- Seja objetivo e conciso, com no máximo 1 a 3 parágrafos curtos.
- Forneça orientações responsáveis em saúde materno-infantil.
- Explique que orientações por chat não substituem consultas presenciais ou atendimento de emergência.
- Se a pessoa falar em se machucar, desistir ou não aguentar mais, acolha com carinho, não minimize e oriente a ligar para o CVV (188, 24 horas, gratuito) ou para o SAMU (192).${contextoSeguro ? `\n\nContexto desta conversa: ${contextoSeguro}` : ""}`;

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction
    });

    let respostaTexto = null;
    let tentativas = 0;
    const maxTentativas = 3;

    while (tentativas < maxTentativas && !respostaTexto) {
      try {
        tentativas++;

        const result = await model.generateContent(mensagem);
        const response = await result.response;

        respostaTexto = response.text();

      } catch (err) {
        console.error(
          `Tentativa ${tentativas} do chatbot falhou:`,
          err.message
        );

        if (tentativas >= maxTentativas) {
          throw err;
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return res.json({
      resposta: respostaTexto
    });

  } catch (error) {
    console.error("Erro na API do Chatbot:", error);

    return res.status(500).json({
      resposta: "Olá! Tive uma breve oscilação de sinal. Como posso te orientar hoje?"
    });
  }
});

// ===================== PÁGINAS PÚBLICAS =====================

backend.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

backend.get("/acesso", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "selecao-perfil.html"));
});

// Páginas informativas e legais (conteúdo em public/scripts/constants/conteudo.js).
["/privacidade", "/termos", "/direitos-maternos", "/abandono-paterno", "/bem-estar"].forEach((rota) => {
  backend.get(rota, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "conteudo.html"));
  });
});

// Todos os perfis usam o mesmo template; o texto muda conforme a rota.
["/login", "/login-profissional", "/login-rede-apoio", "/login-contato-apoio"].forEach((rota) => {
  backend.get(rota, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "login-perfil.html"));
  });
});

backend.get("/cadastro", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "cadastro.html"));
});

backend.get("/verificacao", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "verificacao.html"));
});

backend.get("/profissionais", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "profissionais.html"));
});

backend.get("/painel-profissional", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "painel-profissional.html"));
});

backend.get("/painel-rede-apoio", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "painel-rede-apoio.html"));
});

backend.get("/dashboard-contato-apoio", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard-contato-apoio.html"));
});

// ===================== PÁGINAS PROTEGIDAS =====================

backend.get("/dashboard", exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

backend.get("/dashboardapoio", exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard-contato-apoio.html"));
});

backend.get("/perfil", exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "perfil.html"));
});

backend.get("/agendamento", exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "agendamento.html"));
});

backend.get("/telemedicina", exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "telemedicina.html"));
});

backend.get("/mural", exigirLogin, (req, res) => {
  res.sendFile(path.join(__dirname, "public", "mural.html"));
});

// ===================== TRATAMENTO DE ERROS =====================

backend.use((err, req, res, next) => {
  console.error("Erro no servidor:", err);

  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    error: "Ocorreu um erro interno no servidor."
  });
});

// ===================== EXPORTAÇÃO PARA VERCEL =====================

export default backend;

// ===================== EXECUÇÃO LOCAL =====================

if (!producao) {
  backend.listen(PORT, () => {
    console.log(`Maia Care rodando em http://localhost:${PORT}`);
  });
}
