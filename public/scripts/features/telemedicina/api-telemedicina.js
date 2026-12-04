import { MENSAGENS } from '../../constants/textos.js';

const BASE = '/sala-video';
const STATUS_SEM_ACESSO = [401, 403];

function descreverFalha(status, dados) {
  if (dados.erro || dados.error) return dados.erro || dados.error;
  if (STATUS_SEM_ACESSO.includes(status)) return 'Sua sessão expirou. Entre novamente.';
  return `${MENSAGENS.ERRO_GENERICO} (código ${status})`;
}

async function requisitar(caminho, opcoes) {
  let resposta;
  try {
    resposta = await fetch(`${BASE}${caminho}`, opcoes);
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
  const dados = await resposta.json().catch(() => ({}));
  if (resposta.ok) return { ok: true, dados };
  return { ok: false, erro: descreverFalha(resposta.status, dados) };
}

export const buscarConsultas = () => requisitar('/consultas');

export const buscarConfiguracaoRtc = () => requisitar('/rtc');

export const lerSinais = ({ idConsulta, depois }) => requisitar(`/${idConsulta}/sinais?depois=${depois}`);

export function enviarSinal({ idConsulta, tipo, payload }) {
  return requisitar(`/${idConsulta}/sinais`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tipo, payload }),
    keepalive: true
  });
}
