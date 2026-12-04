import { icone } from '../../ui/icones.js';

const DIAS_ABREVIADOS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const doisDigitos = (n) => String(n).padStart(2, '0');
const paraIso = (ano, mes, dia) => `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(dia)}`;

/**
 * Calendário mensal de leitura: destaca os dias com consulta (ponto + texto para leitores de tela).
 * @param {{ datasComConsulta: Map<string, number>, hojeIso: string }} dados
 */
export function criarCalendarioEventos({ datasComConsulta, hojeIso }) {
  const [anoHoje, mesHoje] = hojeIso.split('-').map(Number);
  const estado = { ano: anoHoje, mes: mesHoje - 1 };
  const elemento = document.createElement('div');
  elemento.className = 'calendario';
  elemento.innerHTML = `
    <div class="calendario__topo">
      <button type="button" class="icone-botao" data-mes="-1" aria-label="Mês anterior">${icone('arrow', 'icone--voltar')}</button>
      <p class="calendario__titulo" aria-live="polite"></p>
      <button type="button" class="icone-botao" data-mes="1" aria-label="Próximo mês">${icone('arrow')}</button>
    </div>
    <div class="calendario__grade"></div>`;
  const grade = elemento.querySelector('.calendario__grade');

  function criarDia(dia) {
    const iso = paraIso(estado.ano, estado.mes, dia);
    const quantidade = datasComConsulta.get(iso) || 0;
    const celula = document.createElement('span');
    celula.className = 'dia dia--leitura';
    celula.dataset.hoje = String(iso === hojeIso);
    celula.dataset.evento = String(quantidade > 0);
    celula.textContent = dia;
    if (quantidade > 0) celula.insertAdjacentHTML('beforeend', `<span class="tm-oculto"> com ${quantidade} consulta(s)</span>`);
    return celula;
  }

  function desenhar() {
    elemento.querySelector('.calendario__titulo').textContent = formatoMes.format(new Date(estado.ano, estado.mes, 1));
    const cabecalhos = DIAS_ABREVIADOS.map((letra) => Object.assign(document.createElement('abbr'), { className: 'calendario__semana', textContent: letra }));
    const vazios = Array.from({ length: new Date(estado.ano, estado.mes, 1).getDay() }, () => document.createElement('span'));
    const dias = Array.from({ length: new Date(estado.ano, estado.mes + 1, 0).getDate() }, (_, i) => criarDia(i + 1));
    grade.replaceChildren(...cabecalhos, ...vazios, ...dias);
  }

  elemento.addEventListener('click', (evento) => {
    const passo = Number(evento.target.closest('[data-mes]')?.dataset.mes);
    if (!passo) return;
    const novo = new Date(estado.ano, estado.mes + passo, 1);
    estado.ano = novo.getFullYear();
    estado.mes = novo.getMonth();
    desenhar();
  });

  desenhar();
  return elemento;
}
