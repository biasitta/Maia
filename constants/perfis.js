export const PERFIS = Object.freeze({
  USUARIO: 'usuario',
  PROFISSIONAL: 'profissional',
  REDE_APOIO: 'rede_apoio',
  CONTATO_APOIO: 'contato_apoio'
});

const METODOS_LEITURA = ['GET', 'HEAD', 'OPTIONS'];

/** Perfis que podem alterar dados (qualquer método HTTP). */
export const PERFIS_COM_ESCRITA = Object.freeze([
  PERFIS.USUARIO,
  PERFIS.PROFISSIONAL,
  PERFIS.REDE_APOIO
]);

export { METODOS_LEITURA };
