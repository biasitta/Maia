const DIAS_SEMANA = { domingo: 0, segunda: 1, terca: 2, quarta: 3, quinta: 4, sexta: 5, sabado: 6 };
const NOMES_DIAS = 'domingo|segunda|ter[cç]a|quarta|quinta|sexta|s[aá]bado';
const REGEX_INTERVALO_DIAS = new RegExp(`(${NOMES_DIAS})(?:-feira)?s?\\s+(?:a|à|até)\\s+(${NOMES_DIAS})`, 'g');
const REGEX_DIA = new RegExp(`(${NOMES_DIAS})`, 'g');
const REGEX_HORAS = /(\d{1,2})(?:[h:](\d{2}))?\s*h?\s*(?:às|as|a|-|–)\s*(\d{1,2})(?:[h:](\d{2}))?\s*h?/;
const DIAS_UTEIS = [1, 2, 3, 4, 5];
const INICIO_PADRAO = '09:00';
const FIM_PADRAO = '18:00';
const DURACAO_PADRAO_MIN = 60;
const PASSO_MINIMO_MIN = 30;
const ANTECEDENCIA_MINIMA_MIN = 60;

const semAcento = (texto) => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const doisDigitos = (n) => String(n).padStart(2, '0');
const paraMinutos = (hhmm) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));
const deMinutos = (min) => `${doisDigitos(Math.floor(min / 60))}:${doisDigitos(min % 60)}`;

function expandirIntervalo(inicio, fim) {
  const dias = [];
  for (let dia = inicio; ; dia = (dia + 1) % 7) {
    dias.push(dia);
    if (dia === fim) return dias;
  }
}

function lerDias(texto) {
  const dias = new Set();
  const semIntervalos = texto.replace(REGEX_INTERVALO_DIAS, (_, de, ate) => {
    expandirIntervalo(DIAS_SEMANA[de], DIAS_SEMANA[ate]).forEach((d) => dias.add(d));
    return ' ';
  });
  [...semIntervalos.matchAll(REGEX_DIA)].forEach(([, nome]) => dias.add(DIAS_SEMANA[nome]));
  return dias.size > 0 ? [...dias] : DIAS_UTEIS;
}

function lerHoras(texto) {
  const achado = texto.match(REGEX_HORAS);
  if (!achado) return { inicio: INICIO_PADRAO, fim: FIM_PADRAO };
  const [, h1, m1 = '00', h2, m2 = '00'] = achado;
  return { inicio: `${doisDigitos(h1)}:${m1}`, fim: `${doisDigitos(h2)}:${m2}` };
}

/**
 * Converte o texto livre do cadastro ("Segunda a sexta, 9h às 18h") em dias e horário.
 * Sem informação legível, assume dias úteis das 9h às 18h.
 * @returns {{ dias: number[], inicio: string, fim: string }}
 */
export function interpretarDisponibilidade(texto = '') {
  const normalizado = semAcento(texto);
  return { dias: lerDias(normalizado), ...lerHoras(normalizado) };
}

export function lerDuracaoMinutos(tempo = '') {
  const minutos = Number((tempo.match(/\d+/) || [])[0]);
  return minutos >= PASSO_MINIMO_MIN ? minutos : DURACAO_PADRAO_MIN;
}

/** Gera horários de início de consulta a cada bloco de 30 minutos que comporte a duração. */
export function gerarHorarios({ inicio, fim, duracaoMin }) {
  const passo = Math.ceil(duracaoMin / PASSO_MINIMO_MIN) * PASSO_MINIMO_MIN;
  const horarios = [];
  for (let min = paraMinutos(inicio); min + duracaoMin <= paraMinutos(fim); min += passo) {
    horarios.push(deMinutos(min));
  }
  return horarios;
}

/** Remove horários ocupados e, no dia de hoje, os que começam em menos de 1 hora. */
export function filtrarHorariosLivres({ horarios, ocupados, dataIso, agora = new Date() }) {
  const hoje = `${agora.getFullYear()}-${doisDigitos(agora.getMonth() + 1)}-${doisDigitos(agora.getDate())}`;
  const limite = agora.getHours() * 60 + agora.getMinutes() + ANTECEDENCIA_MINIMA_MIN;
  return horarios.filter((hora) => {
    if (ocupados.includes(hora)) return false;
    return dataIso !== hoje || paraMinutos(hora) >= limite;
  });
}

export const diaAtende = (disponibilidade, diaDaSemana) => disponibilidade.dias.includes(diaDaSemana);
