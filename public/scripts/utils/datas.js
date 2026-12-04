const TAMANHO_DATA_ISO = 10;

/** "2026-11-30T03:00:00.000Z" -> "30/11/2026". Usa só a parte da data, sem fuso. */
export function formatarDataIso(valor) {
  const [ano, mes, dia] = String(valor).slice(0, TAMANHO_DATA_ISO).split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : '';
}

export function primeiroNome(nomeCompleto = '') {
  return String(nomeCompleto).trim().split(/\s+/)[0] || '';
}
