import { primeiroNome } from '../../utils/datas.js';

export const NIVEIS = Object.freeze({ NENHUM: 'nenhum', ATENCAO: 'atencao', ALERTA: 'alerta' });

const HUMORES_DE_ATENCAO = Object.freeze(['Triste', 'Sozinha', 'Ansiosa', 'Sobrecarregada', 'Assustada', 'Irritada']);
const DIAS_DA_JANELA = 5;
const REGISTROS_DIFICEIS_PARA_ALERTA = 3;
const MS_POR_DIA = 24 * 60 * 60 * 1000;

/** Frases de alto sinal; ficam de fora termos comuns que gerariam alarme falso. */
const FRASES_DE_RISCO = Object.freeze([
  'nao aguento mais', 'quero morrer', 'nao quero mais viver', 'me matar', 'acabar com tudo',
  'desistir de tudo', 'me machucar', 'nao vale a pena viver', 'melhor sem mim'
]);

const ORIENTACAO_URGENTE = 'Se você está pensando em se machucar ou em desistir, por favor procure ajuda agora: ligue 188 (CVV, apoio emocional 24 horas, gratuito) ou 192 (SAMU).';

const MENSAGENS_POR_HUMOR = Object.freeze({
  Triste: 'se sentindo triste. Quer me contar o que aconteceu? Estou aqui para ouvir e ajudar no que eu puder.',
  Sozinha: 'se sentindo sozinha. Você não está sozinha por aqui. Quer conversar um pouco? Também posso lembrar como chamar alguém da sua rede de apoio.',
  Ansiosa: 'se sentindo ansiosa. Respirar devagar por um minuto pode ajudar. Quer me contar o que está pesando hoje?',
  Sobrecarregada: 'se sentindo sobrecarregada. É muita coisa ao mesmo tempo, não é? Quer me contar o que está mais difícil agora?',
  Assustada: 'se sentindo assustada. Quer me contar o que está te preocupando? Se for algo sobre sua saúde ou a do bebê, falar com um profissional faz bem.',
  Irritada: 'se sentindo irritada. Às vezes o cansaço e a pressão pesam demais. Quer desabafar um pouco?'
});

const semAcento = (texto = '') => texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export const isHumorDeAtencao = (emocao) => HUMORES_DE_ATENCAO.includes(emocao);

const temFraseDeRisco = (texto) => FRASES_DE_RISCO.some((frase) => semAcento(texto).includes(frase));

function contarDificeisRecentes(registros, hojeIso) {
  const limite = new Date(hojeIso).getTime() - (DIAS_DA_JANELA - 1) * MS_POR_DIA;
  return registros.filter((r) => isHumorDeAtencao(r.emocao) && new Date(r.data_iso).getTime() >= limite).length;
}

/**
 * Decide se o assistente deve puxar conversa depois de um registro no diário.
 * Não faz diagnóstico: só reconhece o que a própria pessoa registrou.
 * @param {{ emocao: string|null, texto: string, registros: object[], hojeIso: string, nome: string }} dados
 * @returns {{ nivel: string, mensagem: string, contexto: string }}
 */
export function avaliarRegistro({ emocao, texto = '', registros = [], hojeIso, nome = '' }) {
  const saudacao = `Oi${primeiroNome(nome) ? `, ${primeiroNome(nome)}` : ''}.`;
  if (temFraseDeRisco(texto)) {
    return {
      nivel: NIVEIS.ALERTA,
      mensagem: `${saudacao} Li o que você escreveu e me importo com você. ${ORIENTACAO_URGENTE} Eu fico aqui: quer me contar o que está acontecendo?`,
      contexto: 'A usuária escreveu no diário algo que pode indicar risco. Acolha, não minimize e reforce o CVV 188 e o SAMU 192.'
    };
  }
  if (contarDificeisRecentes(registros, hojeIso) >= REGISTROS_DIFICEIS_PARA_ALERTA) {
    return {
      nivel: NIVEIS.ALERTA,
      mensagem: `${saudacao} Percebi que os últimos dias têm sido difíceis para você, e isso importa. Você não precisa passar por isso sozinha. Se estiver pesado demais, o CVV atende 24 horas no 188 (gratuito). Quer conversar agora? Também posso ajudar você a marcar uma consulta com um profissional.`,
      contexto: 'A usuária registrou vários dias seguidos de emoções difíceis. Acolha e sugira apoio profissional e o CVV 188.'
    };
  }
  if (isHumorDeAtencao(emocao)) {
    return {
      nivel: NIVEIS.ATENCAO,
      mensagem: `${saudacao} Vi que você registrou que está ${MENSAGENS_POR_HUMOR[emocao]}`,
      contexto: `A usuária acabou de registrar no diário que está se sentindo ${emocao.toLowerCase()}. A assistente acabou de perguntar se ela quer conversar.`
    };
  }
  return { nivel: NIVEIS.NENHUM, mensagem: '', contexto: '' };
}
