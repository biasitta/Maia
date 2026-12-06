import { buscarLocaisOsm } from '../services/overpass.js';
import { criarLimitadorTentativas } from '../middleware/limitador.js';

const LATITUDE_MAXIMA = 90;
const LONGITUDE_MAXIMA = 180;
const STATUS_MUITAS_TENTATIVAS = 429;
const STATUS_SERVICO_INDISPONIVEL = 502;
const limitador = criarLimitadorTentativas({ janelaMs: 60 * 1000, maximo: 20 });

function lerCoordenadas(consulta) {
  const lat = Number(consulta.lat);
  const lon = Number(consulta.lon);
  const isValida = Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= LATITUDE_MAXIMA && Math.abs(lon) <= LONGITUDE_MAXIMA;
  return isValida ? { lat, lon } : null;
}

export const buscarLocais = async (req, res) => {
  const centro = lerCoordenadas(req.query);
  if (!centro) return res.status(400).json({ erro: 'Informe uma localização válida.' });
  if (!limitador.registrar(String(req.session.usuarioEmail))) {
    return res.status(STATUS_MUITAS_TENTATIVAS).json({ erro: 'Muitas buscas seguidas. Aguarde um minuto.' });
  }

  try {
    return res.json(await buscarLocaisOsm(centro));
  } catch (erro) {
    console.error('Falha ao buscar locais no OpenStreetMap:', erro.errors?.map((e) => e.message).join('; ') || erro.message);
    return res.status(STATUS_SERVICO_INDISPONIVEL).json({
      erro: 'O serviço de mapas não respondeu agora. Tente novamente em instantes.'
    });
  }
};
