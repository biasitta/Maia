import { QUALIDADE } from './constantes.js';

const RTT_BOM_S = 0.3;
const RTT_REGULAR_S = 0.8;

/** Lê o tempo de ida e volta do par de candidatos ativo e o traduz em um nível simples. */
export function classificarQualidade(relatorio) {
  let rtt = null;
  relatorio.forEach((item) => {
    const isParAtivo = item.type === 'candidate-pair' && item.state === 'succeeded' && item.nominated;
    if (isParAtivo && typeof item.currentRoundTripTime === 'number') rtt = item.currentRoundTripTime;
  });
  if (rtt === null) return null;
  if (rtt < RTT_BOM_S) return QUALIDADE.BOA;
  return rtt < RTT_REGULAR_S ? QUALIDADE.REGULAR : QUALIDADE.RUIM;
}
