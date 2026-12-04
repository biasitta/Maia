import crypto from 'node:crypto';

const CODIGO_MINIMO = 100000;
const CODIGO_MAXIMO_EXCLUSIVO = 1000000;

/** O código nunca é guardado em claro: grava-se só o hash, amarrado à usuária. */
export const gerarTokenDoCodigo = (idUsuario, codigo) =>
  crypto.createHash('sha256').update(`${idUsuario}:${codigo}`).digest('hex');

export const gerarCodigo = () => String(crypto.randomInt(CODIGO_MINIMO, CODIGO_MAXIMO_EXCLUSIVO));
