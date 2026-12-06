import { criarLimitadorTentativas, limitarPorEmail } from "../middleware/limitador.js";
import express from "express";
// Importamos todas as funções exportadas do controller (com a extensão .js obrigatória)
import * as clienteController from "../controller/ClienteController.js";
import * as senhaController from "../controller/SenhaController.js";
import * as avaliacaoController from "../controller/AvaliacaoController.js";
import { exigirPerfil } from "../middleware/permissoes.js";
import { PERFIS } from "../constants/perfis.js";

const limitadorVerificacao = criarLimitadorTentativas({ janelaMs: 15 * 60 * 1000, maximo: 5 });

const router = express.Router();

// Middleware para as rotas de API que exigem login (retorna JSON em vez de redirecionar)
function exigirLoginApi(req, res, next) {
  if (req.session && req.session.usuarioEmail) {
    return next();
  }
  return res.status(401).json({ erro: "Não autenticado. Faça login novamente." });
}

// ===================== Autenticação Tradicional =====================
router.post("/cadastro", clienteController.cadastrar);
router.post("/login", clienteController.login);
router.post("/logout", clienteController.logout);

// ===================== Autenticação Google e E-mail =====================
router.post("/google-auth", clienteController.googleAuth);
router.post("/verificar", limitarPorEmail(limitadorVerificacao, "Muitas tentativas. Aguarde alguns minutos."), clienteController.verificarCodigo);
router.post("/reenviar-codigo", clienteController.reenviarCodigo);

// ===================== Recuperação de Senha =====================
router.post("/esqueci-senha", clienteController.solicitarRecuperacaoSenha);
router.post("/redefinir-senha", clienteController.redefinirSenha);

// ===================== Perfil e Dados do Usuário Logado =====================
router.get("/me", exigirLoginApi, clienteController.meusDados);
router.delete("/conta", exigirLoginApi, clienteController.excluirConta);
router.post("/avaliacao", exigirLoginApi, exigirPerfil(PERFIS.USUARIO), avaliacaoController.avaliarConsulta);
router.post("/senha/codigo", exigirLoginApi, senhaController.solicitarCodigoSenha);
router.post("/senha/alterar", exigirLoginApi, senhaController.alterarSenhaComCodigo);
router.get("/perfil", exigirLoginApi, clienteController.paginaPerfil);

// Aceita tanto /perfil quanto /atualizar-perfil para salvar os dados
router.post("/perfil", exigirLoginApi, clienteController.atualizarPerfil);
router.post("/atualizar-perfil", exigirLoginApi, clienteController.atualizarPerfil);

// NOVA ROTA: Remover Contato de Apoio
router.delete("/contato/:id", exigirLoginApi, clienteController.removerContato);

// ===================== Agendamentos =====================
router.post("/agendamento", exigirLoginApi, clienteController.agendarConsulta);
router.get("/meus-agendamento/:email", exigirLoginApi, clienteController.meusAgendamentos);
router.post("/cancelar-agendamento", exigirLoginApi, clienteController.cancelarAgendamento);








// Rota de login exclusiva para Contato de Apoio
router.post("/contato-apoio/login", clienteController.loginContatoApoio);

// Exportação padrão para funcionar com ES Modules
export default router;