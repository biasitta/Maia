import { icone } from '../../ui/icones.js';
import { STATUS_SEM_SALA, PAPEIS } from './constantes.js';

const MODALIDADE_ONLINE = 'online';

function formatarData(dataIso, hora) {
  const [ano, mes, dia] = dataIso.split('-');
  return `${dia}/${mes}/${ano} às ${hora}`;
}

function descreverSala(consulta) {
  const isOnline = String(consulta.tipo_atendimento).toLowerCase() === MODALIDADE_ONLINE;
  if (!isOnline) return { isAberta: false, motivo: 'Consulta presencial: não há sala de vídeo.' };
  if (STATUS_SEM_SALA.includes(String(consulta.status).toLowerCase())) {
    return { isAberta: false, motivo: 'Esta consulta não está mais disponível.' };
  }
  return { isAberta: true, motivo: '' };
}

function criarCartao(consulta, papel) {
  const sala = descreverSala(consulta);
  const item = document.createElement('li');
  item.className = 'tm-cartao tm-consulta';
  item.innerHTML = `
    <div>
      <h3 data-nome></h3>
      <p class="tm-suave" data-detalhe></p>
      <p>${icone('calendar')}<span data-quando></span></p>
      <p class="tm-selo" data-status></p>
      <p class="tm-suave" data-motivo></p>
    </div>
    <button type="button" class="tm-botao" data-entrar></button>`;
  item.querySelector('[data-nome]').textContent = consulta.outro_nome || 'Consulta';
  item.querySelector('[data-detalhe]').textContent = consulta.outro_detalhe || '';
  item.querySelector('[data-quando]').textContent = ` ${formatarData(consulta.data, consulta.hora)}`;
  item.querySelector('[data-status]').textContent = `Status: ${consulta.status}`;
  item.querySelector('[data-motivo]').textContent = sala.motivo;
  const botao = item.querySelector('[data-entrar]');
  botao.innerHTML = `${icone('video')}<span>${papel === PAPEIS.PROFISSIONAL ? 'Iniciar videochamada' : 'Entrar na sala'}</span>`;
  botao.disabled = !sala.isAberta;
  botao.dataset.idConsulta = consulta.id_agendamento;
  return item;
}

/**
 * Desenha as consultas online agendadas.
 * @param {{ destino: HTMLElement, consultas: object[], papel: string, aoEntrar: (c: object) => void }} dados
 */
export function renderizarConsultas({ destino, consultas, papel, aoEntrar }) {
  destino.replaceChildren();
  if (consultas.length === 0) {
    destino.innerHTML = '<li class="tm-cartao">Nenhuma consulta agendada por enquanto.</li>';
    return;
  }
  destino.append(...consultas.map((c) => criarCartao(c, papel)));
  destino.onclick = (evento) => {
    const botao = evento.target.closest('[data-entrar]');
    if (!botao) return;
    const consulta = consultas.find((c) => String(c.id_agendamento) === botao.dataset.idConsulta);
    aoEntrar(consulta);
  };
}
