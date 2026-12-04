import { icone } from './icones.js';

const DIAS_ABREVIADOS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const DIAS_COMPLETOS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const formatoDia = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });
const doisDigitos = (n) => String(n).padStart(2, '0');
const paraIso = (ano, mes, dia) => `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(dia)}`;

/**
 * Calendário mensal navegável em que todo dia é um botão. Dias com registro/consulta
 * recebem um ponto e uma descrição lida por leitores de tela (nunca só a cor).
 * @param {{ hojeIso: string, aoSelecionar: (dataIso: string) => void, descreverDia?: (dataIso: string) => string }} opcoes
 */
export function criarCalendarioMensal({ hojeIso, aoSelecionar, descreverDia = () => '' }) {
  const [anoHoje, mesHoje] = hojeIso.split('-').map(Number);
  const estado = { ano: anoHoje, mes: mesHoje - 1, selecionada: hojeIso, marcadores: new Map() };

  const elemento = document.createElement('div');
  elemento.className = 'calendario';
  elemento.innerHTML = `
    <div class="calendario__topo">
      <button type="button" class="icone-botao" data-mes="-1" aria-label="Mês anterior">${icone('arrow', 'icone--voltar')}</button>
      <p class="calendario__titulo" aria-live="polite"></p>
      <button type="button" class="icone-botao" data-mes="1" aria-label="Próximo mês">${icone('arrow')}</button>
    </div>
    <div class="calendario__grade" role="group" aria-label="Dias do mês"></div>`;
  const grade = elemento.querySelector('.calendario__grade');

  function criarDia(dia) {
    const iso = paraIso(estado.ano, estado.mes, dia);
    const marca = estado.marcadores.get(iso);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'dia';
    botao.textContent = dia;
    const extras = [iso === hojeIso ? 'hoje' : '', descreverDia(iso)].filter(Boolean).join(', ');
    botao.setAttribute('aria-label', `${formatoDia.format(new Date(estado.ano, estado.mes, dia))}${extras ? `, ${extras}` : ''}`);
    botao.setAttribute('aria-pressed', String(iso === estado.selecionada));
    botao.dataset.hoje = String(iso === hojeIso);
    botao.dataset.marca = String(Boolean(marca));
    if (marca?.humor) botao.dataset.humor = marca.humor;
    botao.addEventListener('click', () => {
      estado.selecionada = iso;
      desenhar();
      aoSelecionar(iso);
    });
    return botao;
  }

  function desenhar() {
    elemento.querySelector('.calendario__titulo').textContent = formatoMes.format(new Date(estado.ano, estado.mes, 1));
    const cabecalhos = DIAS_ABREVIADOS.map((letra, i) =>
      Object.assign(document.createElement('abbr'), { className: 'calendario__semana', textContent: letra, title: DIAS_COMPLETOS[i] })
    );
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
  return {
    elemento,
    /** Atualiza os dias marcados (Map data -> { humor? }) e, opcionalmente, o dia selecionado. */
    atualizar({ marcadores, selecionada }) {
      estado.marcadores = marcadores;
      if (selecionada) estado.selecionada = selecionada;
      desenhar();
    }
  };
}
