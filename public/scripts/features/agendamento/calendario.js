import { icone } from '../../ui/icones.js';

const MESES_A_FRENTE = 3;
const DIAS_ABREVIADOS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const DIAS_COMPLETOS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
const formatoMes = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const formatoDia = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });

const doisDigitos = (n) => String(n).padStart(2, '0');
export const paraIso = (ano, mes, dia) => `${ano}-${doisDigitos(mes + 1)}-${doisDigitos(dia)}`;

function inicioDoDia(data) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

/**
 * Calendário mensal acessível: cada dia é um botão com data por extenso.
 * @param {{ aoEscolher: (dataIso: string) => void, isDiaDisponivel: (diaDaSemana: number) => boolean }} opcoes
 */
export function criarCalendario({ aoEscolher, isDiaDisponivel }) {
  const hoje = inicioDoDia(new Date());
  const limite = new Date(hoje.getFullYear(), hoje.getMonth() + MESES_A_FRENTE, hoje.getDate());
  const estado = { ano: hoje.getFullYear(), mes: hoje.getMonth(), escolhida: null };
  let verificar = isDiaDisponivel;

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
    const data = new Date(estado.ano, estado.mes, dia);
    const iso = paraIso(estado.ano, estado.mes, dia);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'dia';
    botao.textContent = dia;
    botao.setAttribute('aria-label', formatoDia.format(data));
    botao.setAttribute('aria-pressed', String(iso === estado.escolhida));
    botao.dataset.hoje = String(data.getTime() === hoje.getTime());
    botao.disabled = data < hoje || data > limite || !verificar(data.getDay());
    botao.addEventListener('click', () => {
      estado.escolhida = iso;
      desenhar();
      aoEscolher(iso);
    });
    return botao;
  }

  function desenhar() {
    elemento.querySelector('.calendario__titulo').textContent = formatoMes.format(new Date(estado.ano, estado.mes, 1));
    const primeiroDiaDaSemana = new Date(estado.ano, estado.mes, 1).getDay();
    const diasNoMes = new Date(estado.ano, estado.mes + 1, 0).getDate();
    const cabecalhos = DIAS_ABREVIADOS.map((letra, i) => {
      const celula = document.createElement('abbr');
      celula.className = 'calendario__semana';
      celula.textContent = letra;
      celula.title = DIAS_COMPLETOS[i];
      return celula;
    });
    const vazios = Array.from({ length: primeiroDiaDaSemana }, () => document.createElement('span'));
    const dias = Array.from({ length: diasNoMes }, (_, i) => criarDia(i + 1));
    grade.replaceChildren(...cabecalhos, ...vazios, ...dias);
  }

  elemento.addEventListener('click', (evento) => {
    const passo = Number(evento.target.closest('[data-mes]')?.dataset.mes);
    if (!passo) return;
    const novo = new Date(estado.ano, estado.mes + passo, 1);
    const isForaDoLimite = novo < new Date(hoje.getFullYear(), hoje.getMonth(), 1) || novo > limite;
    if (isForaDoLimite) return;
    estado.ano = novo.getFullYear();
    estado.mes = novo.getMonth();
    desenhar();
  });

  desenhar();
  return {
    elemento,
    /** Troca a regra de dias atendidos (ao mudar de profissional) e limpa a escolha. */
    redefinir(novaRegra) {
      verificar = novaRegra;
      estado.escolhida = null;
      desenhar();
    }
  };
}
