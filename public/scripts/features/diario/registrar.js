import { enviarMensagemDoAssistente } from '../../services/assistente.js';
import { listarRegistros, salvarRegistro } from './api.js';
import { avaliarRegistro, NIVEIS } from './acompanhamento.js';

/**
 * Salva o registro e, se ele (ou o histórico recente) indicar que a pessoa não está bem,
 * pede ao assistente que pergunte como ela está.
 * @returns {Promise<{ ok: boolean, erro?: string, registradoEm?: Date, nivel?: string }>}
 */
export async function registrarHumor({ emocao, texto, nome }) {
  const resposta = await salvarRegistro({ emocao, texto });
  if (!resposta.ok) return resposta;

  const registradoEm = new Date();
  const historico = await listarRegistros();
  const registros = historico.ok && Array.isArray(historico.dados) ? historico.dados : [];
  const aviso = avaliarRegistro({ emocao, texto, registros, nome, hojeIso: registradoEm.toLocaleDateString('sv-SE') });
  if (aviso.nivel !== NIVEIS.NENHUM) enviarMensagemDoAssistente({ texto: aviso.mensagem, contexto: aviso.contexto });
  return { ok: true, registradoEm, nivel: aviso.nivel };
}
