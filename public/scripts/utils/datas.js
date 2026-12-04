const TAMANHO_DATA_ISO = 10;

/** "2026-11-30T03:00:00.000Z" -> "30/11/2026". Usa só a parte da data, sem fuso. */
export function formatarDataIso(valor) {
  const [ano, mes, dia] = String(valor).slice(0, TAMANHO_DATA_ISO).split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : '';
}

export function primeiroNome(nomeCompleto = '') {
  return String(nomeCompleto).trim().split(/\s+/)[0] || '';
}

const formatoHora = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** "03/12/2026 às 19:42" a partir de um Date. */
export function formatarDataHora(data) {
  const dataIso = data.toLocaleDateString('sv-SE');
  return `${formatarDataIso(dataIso)} às ${formatoHora.format(data)}`;
}
