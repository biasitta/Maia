import { requisitar } from '../../services/http.js';

export const enviarAvaliacao = ({ idAgendamento, nota, comentario }) =>
  requisitar('/cliente/avaliacao', { metodo: 'POST', corpo: { id_agendamento: idAgendamento, nota, comentario } });

export const buscarResumoDoProfissional = (idProfissional) =>
  requisitar(`/dados/profissionais/${idProfissional}/avaliacoes`);

/** Usado no painel do profissional (só enxerga as próprias avaliações). */
export const buscarMinhasAvaliacoes = () => requisitar('/profissional/avaliacoes');
