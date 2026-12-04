import { requisitar } from '../../services/http.js';
import { MENSAGENS } from '../../constants/textos.js';
import { RAIO_BUSCA_METROS, RAIO_HOSPITAIS_METROS, LIMITE_POR_CATEGORIA } from './tipos.js';

const URL_OVERPASS = 'https://overpass-api.de/api/interpreter';
const URL_NOMINATIM = 'https://nominatim.openstreetmap.org/search';
/** Cada categoria tem a própria consulta e o próprio limite, para uma não esconder a outra. */
const CATEGORIAS_OSM = [
  { filtros: ['"amenity"="hospital"', '"healthcare"="hospital"'], raio: RAIO_HOSPITAIS_METROS },
  { filtros: ['"amenity"="clinic"', '"healthcare"="centre"'], raio: RAIO_BUSCA_METROS },
  { filtros: ['"healthcare"~"psychotherapist|psychologist"'], raio: RAIO_BUSCA_METROS },
  { filtros: ['"amenity"="social_facility"'], raio: RAIO_BUSCA_METROS }
];

function montarConsulta({ lat, lon }) {
  const blocos = CATEGORIAS_OSM.map(({ filtros, raio }) => {
    const buscas = filtros.map((filtro) => `nwr(around:${raio},${lat},${lon})[${filtro}];`).join('');
    return `(${buscas});out center tags ${LIMITE_POR_CATEGORIA};`;
  });
  return `[out:json][timeout:30];${blocos.join('')}`;
}

/** Locais de saúde e assistência próximos, do OpenStreetMap. */
export async function buscarLocaisProximos(centro) {
  try {
    const resposta = await fetch(URL_OVERPASS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(montarConsulta(centro))}`
    });
    if (!resposta.ok) return { ok: false, erro: 'O serviço de mapas está ocupado. Tente novamente em instantes.' };
    return { ok: true, dados: await resposta.json() };
  } catch {
    return { ok: false, erro: 'Não foi possível carregar os locais agora. Verifique sua internet e tente de novo.' };
  }
}

/** Converte um endereço ou cidade em coordenadas. */
export async function geocodificar(texto) {
  try {
    const url = `${URL_NOMINATIM}?format=json&limit=1&countrycodes=br&accept-language=pt-BR&q=${encodeURIComponent(texto)}`;
    const resposta = await fetch(url);
    const achados = await resposta.json();
    if (achados.length === 0) return { ok: false, erro: 'Não encontramos esse endereço. Tente incluir a cidade.' };
    return { ok: true, lat: Number(achados[0].lat), lon: Number(achados[0].lon), rotulo: achados[0].display_name };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}

export const listarVoluntarias = () => requisitar('/dados/rede-apoio');

export const solicitarApoio = (dados) => requisitar('/dados/chamados', { metodo: 'POST', corpo: dados });
