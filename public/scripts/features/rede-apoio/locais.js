import { TIPOS_LOCAL } from './tipos.js';

const RAIO_TERRA_KM = 6371;
const REGEX_MATERNIDADE = /matern/i;
const SEM_NOME = '';

/** Decide a categoria de um elemento do OpenStreetMap; null quando não interessa. */
export function classificarElemento(tags = {}) {
  if (tags.healthcare === 'psychotherapist' || tags.healthcare === 'psychologist') return TIPOS_LOCAL.mental.id;
  if (tags.amenity === 'hospital' || REGEX_MATERNIDADE.test(tags.name || '')) return TIPOS_LOCAL.hospital.id;
  if (tags.amenity === 'social_facility') return TIPOS_LOCAL.social.id;
  if (tags.amenity === 'clinic' || tags.healthcare === 'centre' || tags.healthcare === 'clinic') return TIPOS_LOCAL.saude.id;
  return null;
}

export function montarEndereco(tags = {}) {
  const rua = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(', ');
  return [rua, tags['addr:suburb'], tags['addr:city']].filter(Boolean).join(' - ');
}

export function distanciaKm(origem, destino) {
  const paraRadianos = (graus) => (graus * Math.PI) / 180;
  const dLat = paraRadianos(destino.lat - origem.lat);
  const dLon = paraRadianos(destino.lon - origem.lon);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(paraRadianos(origem.lat)) * Math.cos(paraRadianos(destino.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * RAIO_TERRA_KM * Math.asin(Math.sqrt(a));
}

function converterElemento(elemento) {
  const tags = elemento.tags || {};
  const tipo = classificarElemento(tags);
  const lat = elemento.lat ?? elemento.center?.lat;
  const lon = elemento.lon ?? elemento.center?.lon;
  const nome = tags.name || SEM_NOME;
  if (!tipo || !nome || lat === undefined || lon === undefined) return null;
  return {
    id: `osm-${elemento.type}-${elemento.id}`,
    nome,
    tipo,
    endereco: montarEndereco(tags),
    telefone: tags.phone || tags['contact:phone'] || '',
    lat,
    lon
  };
}

/** Transforma a resposta do Overpass em locais ordenados pela distância ao centro. */
export function normalizarLocais(resposta, centro) {
  const vistos = new Set();
  return (resposta.elements || [])
    .map(converterElemento)
    .filter((local) => local && !vistos.has(local.id) && vistos.add(local.id))
    .map((local) => ({ ...local, distanciaKm: distanciaKm(centro, local) }))
    .sort((a, b) => a.distanciaKm - b.distanciaKm);
}

export const linkRota = ({ lat, lon }) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`;

export const linkTelefone = (telefone) => `tel:${String(telefone).replace(/[^\d+]/g, '')}`;

export function formatarDistancia(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace('.', ',')} km`;
}
