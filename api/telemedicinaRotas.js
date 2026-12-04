import { Router } from 'express';
import * as telemedicina from '../controller/TelemedicinaController.js';
import { exigirPerfil } from '../middleware/permissoes.js';
import { PERFIS } from '../constants/perfis.js';

const router = Router();

// Contato de apoio fica de fora de propósito: a conversa é só entre usuária e profissional.
router.use(exigirPerfil(PERFIS.USUARIO, PERFIS.PROFISSIONAL));

router.get('/consultas', telemedicina.listarConsultas);
router.get('/rtc', telemedicina.obterConfiguracaoRtc);
router.get('/:id/sinais', telemedicina.lerSinais);
router.post('/:id/sinais', telemedicina.enviarSinal);

export default router;
