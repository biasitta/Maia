import { Router } from "express";
import * as profissionalController from "../controller/ProfissionalController.js";
import ProntuarioController from "../controller/prontuarioController.js";
import { exigirPerfil } from "../middleware/permissoes.js";
import * as avaliacaoController from "../controller/AvaliacaoController.js";
import { PERFIS } from "../constants/perfis.js";

const apenasProfissional = exigirPerfil(PERFIS.PROFISSIONAL);

const router = Router();

// Rota de Login do Profissional
router.post("/login", profissionalController.loginProfissional);

// CRUD e Filtros Gerais
router.get("/", profissionalController.listarProfissionais);
router.get("/especialidade/:nome", profissionalController.filtrarPorEspecialidade);

// Rotas do Painel Médico / Profissional (Rotas estáticas antes das rotas com :id)
router.get("/agendamentos", apenasProfissional, profissionalController.listarAgendamentosProfissional);
router.post("/agendamento/status", apenasProfissional, profissionalController.atualizarStatusAgendamento);
router.post("/prontuario", apenasProfissional, ProntuarioController.salvar);
router.get("/prontuario/:email", apenasProfissional, ProntuarioController.buscarPorEmail);

// Rotas com Parâmetros Dinâmicos
const exigirSessao = (req, res, next) =>
    req.session?.tipoUsuario ? next() : res.status(401).json({ erro: "Entre na sua conta para ver as avaliações." });

router.get("/avaliacoes", apenasProfissional, avaliacaoController.minhasAvaliacoes);
router.get("/:id/avaliacoes", exigirSessao, avaliacaoController.resumoDoProfissional);
router.get("/:id/horarios-ocupados", profissionalController.listarHorariosOcupados);
router.get("/:id", profissionalController.buscarProfissionalPorId);
// Cadastro/edição/remoção de profissionais não tem perfil administrativo: ficam fora da API pública.

export default router;
