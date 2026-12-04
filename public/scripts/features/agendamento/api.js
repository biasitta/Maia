import { requisitar } from '../../services/http.js';

const ROTA_CLIENTE = '/cliente';

export const buscarPerfil = () => requisitar(`${ROTA_CLIENTE}/me`);

export const buscarHorariosOcupados = ({ idProfissional, dataIso }) =>
  requisitar(`/dados/profissionais/${idProfissional}/horarios-ocupados?data=${dataIso}`);

export const agendar = (dados) => requisitar(`${ROTA_CLIENTE}/agendamento`, { metodo: 'POST', corpo: dados });

/** O servidor ignora o trecho final e usa o e-mail da sessão. */
export const listarConsultas = () => requisitar(`${ROTA_CLIENTE}/meus-agendamento/sessao`);

export const cancelarConsulta = (idAgendamento) =>
  requisitar(`${ROTA_CLIENTE}/cancelar-agendamento`, { metodo: 'POST', corpo: { id_agendamento: idAgendamento } });
