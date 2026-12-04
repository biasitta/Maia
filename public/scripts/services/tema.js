import { CHAVE_TEMA, TEMAS } from '../constants/textos.js';

/** Preferência de tema não é dado sensível; localStorage é adequado aqui. */
function lerPreferencia() {
  try {
    return localStorage.getItem(CHAVE_TEMA);
  } catch {
    return null;
  }
}

export function isAltoContraste() {
  return document.documentElement.dataset.tema === TEMAS.ALTO_CONTRASTE;
}

export function aplicarTema(tema) {
  document.documentElement.dataset.tema = tema;
  try {
    localStorage.setItem(CHAVE_TEMA, tema);
  } catch {
    /* armazenamento indisponível: o tema vale só nesta sessão */
  }
}

export function alternarAltoContraste() {
  aplicarTema(isAltoContraste() ? TEMAS.PADRAO : TEMAS.ALTO_CONTRASTE);
  return isAltoContraste();
}

/** Aplica o tema salvo, ou o preferido pelo sistema operacional. */
export function iniciarTema() {
  const salvo = lerPreferencia();
  const sistemaPedeContraste = window.matchMedia('(prefers-contrast: more)').matches;
  const tema = salvo || (sistemaPedeContraste ? TEMAS.ALTO_CONTRASTE : TEMAS.PADRAO);
  document.documentElement.dataset.tema = tema;
}
