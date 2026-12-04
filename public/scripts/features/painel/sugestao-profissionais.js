const LIMITE_SUGESTOES = 3;
const PREFERENCIAS_POR_FASE = Object.freeze({
  puerpera: /psic|pediatr|lactac|enferm/i,
  gestante: /obstet|ginec|psic|nutri/i
});

const nomeDaFase = (fase = '') => (String(fase).toLowerCase().startsWith('puer') ? 'puerpera' : 'gestante');

/**
 * Escolhe quem destacar no painel: primeiro as especialidades mais úteis para a fase,
 * depois as melhores avaliações.
 */
export function sugerirProfissionais(profissionais, fase, limite = LIMITE_SUGESTOES) {
  const preferencia = PREFERENCIAS_POR_FASE[nomeDaFase(fase)];
  const pontuar = (p) => (preferencia.test(p.especialidade || '') ? 1 : 0);
  return [...profissionais]
    .sort((a, b) => pontuar(b) - pontuar(a) || Number(b.avaliacao) - Number(a.avaliacao))
    .slice(0, limite);
}
