import {
  CATEGORIAS_OSM, LIMITE_POR_CATEGORIA, SERVIDORES_OVERPASS, TEMPO_LIMITE_MS,
  VALIDADE_CACHE_MS, LIMITE_ENTRADAS_CACHE, CASAS_DECIMAIS_CACHE
} from '../constants/mapa.js';

const cache = new Map();

export function montarConsulta({ lat, lon }) {
  const blocos = CATEGORIAS_OSM.map(({ filtros, raio }) => {
    const buscas = filtros.map((filtro) => `nwr(around:${raio},${lat},${lon})[${filtro}];`).join('');
    return `(${buscas});out center tags ${LIMITE_POR_CATEGORIA};`;
  });
  return `[out:json][timeout:25];${blocos.join('')}`;
}

/** Arredonda (~110 m) para que buscas no mesmo lugar reaproveitem o resultado. */
export const chaveDoCache = ({ lat, lon }) => `${lat.toFixed(CASAS_DECIMAIS_CACHE)},${lon.toFixed(CASAS_DECIMAIS_CACHE)}`;

async function consultarServidor(servidor, consulta) {
  const resposta = await fetch(servidor, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `data=${encodeURIComponent(consulta)}`,
    signal: AbortSignal.timeout(TEMPO_LIMITE_MS)
  });
  if (!resposta.ok) throw new Error(`Overpass respondeu ${resposta.status}`);
  const dados = await resposta.json();
  if (!Array.isArray(dados.elements)) throw new Error('Resposta do Overpass sem elementos');
  return dados;
}

function guardarNoCache(chave, dados, agora) {
  if (cache.size >= LIMITE_ENTRADAS_CACHE) cache.delete(cache.keys().next().value);
  cache.set(chave, { dados, expiraEm: agora + VALIDADE_CACHE_MS });
}

/**
 * Busca hospitais, unidades de saúde e serviços sociais ao redor de um ponto.
 * A chamada parte do servidor (sem bloqueio de CORS ou extensões do navegador) e usa o primeiro
 * servidor público que responder.
 */
export async function buscarLocaisOsm(centro, agora = Date.now()) {
  const chave = chaveDoCache(centro);
  const guardado = cache.get(chave);
  if (guardado && guardado.expiraEm > agora) return guardado.dados;

  const consulta = montarConsulta(centro);
  const dados = await Promise.any(SERVIDORES_OVERPASS.map((servidor) => consultarServidor(servidor, consulta)));
  guardarNoCache(chave, dados, agora);
  return dados;
}
