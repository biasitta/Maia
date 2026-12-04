const ULTIMA_SEMANA_PRIMEIRO_TRIMESTRE = 13;
const ULTIMA_SEMANA_SEGUNDO_TRIMESTRE = 27;
const LIMITE_NOVIDADES = 4;
const STATUS_ENCERRADOS = ['cancelado', 'cancelada', 'realizada'];

const ORIENTACAO_POR_TRIMESTRE = Object.freeze({
  1: 'Neste começo, o pré-natal é a base de tudo. Converse com seu médico sobre exames e suplementos recomendados para você.',
  2: 'Muitas gestantes sentem mais disposição nesta fase. Mantenha o pré-natal em dia e pergunte à sua equipe que atividades físicas são seguras para você.',
  3: 'Reta final: converse com sua equipe sobre o plano de parto, a mala da maternidade e os sinais do início do trabalho de parto.'
});

export function descobrirTrimestre(semanas) {
  if (semanas <= ULTIMA_SEMANA_PRIMEIRO_TRIMESTRE) return 1;
  return semanas <= ULTIMA_SEMANA_SEGUNDO_TRIMESTRE ? 2 : 3;
}

const isPuerpera = (fase = '') => String(fase).toLowerCase().startsWith('puer');
const isAtiva = (consulta) => !STATUS_ENCERRADOS.includes(String(consulta.status).toLowerCase());

/** A primeira consulta ativa de hoje em diante (a lista já vem ordenada por data). */
export function acharProximaConsulta(consultas, hojeIso) {
  return consultas.find((c) => isAtiva(c) && c.data_agendamento >= hojeIso);
}

function novidadeDeFase(perfil) {
  if (isPuerpera(perfil.Fase)) {
    return {
      icone: 'heart',
      titulo: 'Cuidando de você no pós-parto',
      texto: 'Descanse quando puder e peça ajuda com as tarefas. Se a tristeza ou a ansiedade durarem mais de duas semanas, procure apoio.',
      href: '/bem-estar',
      rotulo: 'Ler o guia de bem-estar'
    };
  }
  const semanas = Number(perfil.SemanasGestacao);
  if (!Number.isInteger(semanas) || semanas <= 0) return null;
  const trimestre = descobrirTrimestre(semanas);
  return {
    icone: 'heart',
    titulo: `Semana ${semanas}, ${trimestre}º trimestre`,
    texto: ORIENTACAO_POR_TRIMESTRE[trimestre],
    href: '/agendamento.html',
    rotulo: 'Agendar uma consulta'
  };
}

function novidadeDeConsulta(consultas, hojeIso) {
  const proxima = acharProximaConsulta(consultas, hojeIso);
  if (!proxima) {
    return { icone: 'calendar', titulo: 'Nenhuma consulta agendada', texto: 'Manter o acompanhamento em dia faz diferença. Veja os profissionais disponíveis.', href: '/profissionais.html', rotulo: 'Ver profissionais' };
  }
  return {
    icone: 'calendar',
    titulo: 'Sua próxima consulta',
    texto: `${proxima.data_formatada} às ${proxima.horario}, com ${proxima.profissional_nome}.`,
    href: '/agendamento.html',
    rotulo: 'Ver meus agendamentos'
  };
}

const NOVIDADES_FIXAS = Object.freeze([
  { icone: 'book', titulo: 'Como você está hoje?', texto: 'Registrar suas emoções no diário ajuda a perceber padrões e a conversar melhor com os profissionais.', href: '/diario.html', rotulo: 'Abrir o diário' },
  { icone: 'shield', titulo: 'Conheça seus direitos', texto: 'Licença-maternidade, estabilidade e consultas de pré-natal: veja o que a lei garante.', href: '/direitos-maternos', rotulo: 'Ler sobre direitos maternos' }
]);

/**
 * Monta os cartões de "Novidades" a partir dos dados reais da usuária.
 * @returns {{ icone: string, titulo: string, texto: string, href: string, rotulo: string }[]}
 */
export function gerarNovidades({ perfil, consultas, hojeIso }) {
  const personalizadas = [novidadeDeFase(perfil), novidadeDeConsulta(consultas, hojeIso)].filter(Boolean);
  return [...personalizadas, ...NOVIDADES_FIXAS].slice(0, LIMITE_NOVIDADES);
}

/** Orientações para quem acompanha a usuária em modo leitura. */
export const NOVIDADES_CONTATO_APOIO = Object.freeze([
  { icone: 'users', titulo: 'Ouça sem julgar', texto: 'Muitas vezes ela só precisa ser ouvida. Perguntar "como você está?" com calma já ajuda.', href: '/bem-estar', rotulo: 'Guia de bem-estar' },
  { icone: 'hand-heart', titulo: 'Ofereça ajuda prática', texto: 'Refeições, tarefas da casa ou cuidar do bebê por um tempo para ela descansar são formas concretas de apoio.', href: '', rotulo: '' },
  { icone: 'alert', titulo: 'Atenção aos sinais de alerta', texto: 'Tristeza que não passa, choro frequente ou falta de vontade de cuidar de si merecem conversa e ajuda profissional. Em crise, o CVV atende no 188.', href: '/bem-estar', rotulo: 'Saiba mais' }
]);
