export const SERVIDORES_OVERPASS = Object.freeze([
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter'
]);
export const RAIO_BUSCA_METROS = 6000;
export const RAIO_HOSPITAIS_METROS = 15000;
export const LIMITE_POR_CATEGORIA = 30;
export const TEMPO_LIMITE_MS = 8000;
export const VALIDADE_CACHE_MS = 10 * 60 * 1000;
export const LIMITE_ENTRADAS_CACHE = 200;
export const CASAS_DECIMAIS_CACHE = 3;

/** Cada categoria tem o próprio limite, para uma não esconder a outra. */
export const CATEGORIAS_OSM = Object.freeze([
  { filtros: ['"amenity"="hospital"', '"healthcare"="hospital"'], raio: RAIO_HOSPITAIS_METROS },
  { filtros: ['"amenity"="clinic"', '"healthcare"="centre"'], raio: RAIO_BUSCA_METROS },
  { filtros: ['"healthcare"~"psychotherapist|psychologist"'], raio: RAIO_BUSCA_METROS },
  { filtros: ['"amenity"="social_facility"'], raio: RAIO_BUSCA_METROS }
]);
