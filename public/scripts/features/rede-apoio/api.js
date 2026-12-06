import { requisitar } from '../../services/http.js';
import { MENSAGENS } from '../../constants/textos.js';

const URL_NOMINATIM = 'https://nominatim.openstreetmap.org/search';
/** Locais de saúde e assistência próximos. A busca passa pelo nosso servidor, que consulta o OpenStreetMap. */
export async function buscarLocaisProximos({ lat, lon }) {
  const resposta = await requisitar(`/dados/locais?lat=${lat}&lon=${lon}`);
  if (resposta.ok) return resposta;
  return { ok: false, erro: resposta.erro || 'Não foi possível carregar os locais agora.' };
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
