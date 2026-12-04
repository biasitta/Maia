import { MENSAGENS, SENHA_TAMANHO_MINIMO } from '../constants/textos.js';

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Cada validador devolve '' quando válido, ou a mensagem de erro. */
export function validarEmail(valor) {
  return REGEX_EMAIL.test(String(valor).trim()) ? '' : MENSAGENS.EMAIL_INVALIDO;
}

export function validarSenha(valor) {
  return String(valor).length >= SENHA_TAMANHO_MINIMO ? '' : MENSAGENS.SENHA_CURTA;
}

export function validarObrigatorio(valor) {
  return String(valor).trim() ? '' : MENSAGENS.CAMPOS_OBRIGATORIOS;
}

const REGEX_TELEFONE = /^\(?\d{2}\)?\s?9\d{4}-?\d{4}$/;
const SEMANAS_MAXIMAS = 42;
const IDADE_MINIMA_ANOS = 12;

export function validarTelefone(valor) {
  return REGEX_TELEFONE.test(String(valor).trim()) ? '' : MENSAGENS.TELEFONE_INVALIDO;
}

export function validarSemanas(valor) {
  if (valor === '' || valor === null) return '';
  const semanas = Number(valor);
  const isValida = Number.isInteger(semanas) && semanas >= 0 && semanas <= SEMANAS_MAXIMAS;
  return isValida ? '' : MENSAGENS.SEMANAS_INVALIDAS;
}

export function validarDataNascimento(valor, hoje = new Date()) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return MENSAGENS.DATA_INVALIDA;
  const limite = new Date(hoje);
  limite.setFullYear(limite.getFullYear() - IDADE_MINIMA_ANOS);
  return data <= limite ? '' : MENSAGENS.DATA_INVALIDA;
}

export function validarConsentimento(isMarcado) {
  return isMarcado ? '' : MENSAGENS.CONSENTIMENTO_OBRIGATORIO;
}
