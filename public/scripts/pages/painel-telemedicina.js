import { toast } from '../ui/toast.js';
import { iniciarTelemedicina } from './telemedicina.js';
import { abrirSalaVideo } from '../features/telemedicina/sala-video.js';
import { buscarMinhasAvaliacoes, criarResumoAvaliacoes } from '../features/avaliacao/index.js';

const STATUS_URL = '/profissional/agendamento/status';

async function mudarStatus(idAgendamento, status) {
  const resposta = await fetch(STATUS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_agendamento: idAgendamento, status })
  });
  const dados = await resposta.json().catch(() => ({}));
  if (!resposta.ok) return toast.erro(dados.erro || 'Não foi possível atualizar a consulta.');
  toast.sucesso(`Consulta ${status.toLowerCase()}.`);
  window.carregarConsultas?.();
  const lista = document.getElementById('lista-consultas');
  if (lista?.isConnected) iniciarTelemedicina(lista);
}

/** A tabela da agenda é do código legado: usamos delegação de eventos nos botões dela. */
async function aoClicarNaAgenda(evento) {
  const botaoStatus = evento.target.closest('[data-status-id]');
  if (botaoStatus) return mudarStatus(botaoStatus.dataset.statusId, botaoStatus.dataset.statusValor);

  const botaoAtender = evento.target.closest('[data-atender-id]');
  if (botaoAtender) {
    const { atenderEmail, atenderNome, atenderId } = botaoAtender.dataset;
    return window.abrirAtendimento(atenderEmail, atenderNome, Number(atenderId));
  }

  const botaoSala = evento.target.closest('[data-sala-id]');
  if (!botaoSala) return;
  const consulta = { id_agendamento: Number(botaoSala.dataset.salaId), outro_nome: botaoSala.dataset.salaNome };
  await abrirSalaVideo({ consulta, papel: 'profissional' });
  toast.sucesso('Chamada encerrada.');
}

document.addEventListener('click', aoClicarNaAgenda);
const lista = document.getElementById('lista-consultas');
if (lista) iniciarTelemedicina(lista);

async function carregarAvaliacoes() {
  const destino = document.getElementById('avaliacoes-profissional');
  if (!destino) return;
  const resposta = await buscarMinhasAvaliacoes();
  if (!resposta.ok) return (destino.textContent = resposta.erro);
  destino.replaceChildren(criarResumoAvaliacoes(resposta.dados));
}

carregarAvaliacoes();
