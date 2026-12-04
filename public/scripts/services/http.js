import { MENSAGENS } from '../constants/textos.js';

const STATUS_SEM_SESSAO = [401];

function descreverFalha(status, dados) {
  const mensagem = dados.erro || dados.mensagem || dados.error;
  if (mensagem) return mensagem;
  if (STATUS_SEM_SESSAO.includes(status)) return 'Sua sessão expirou. Entre novamente.';
  return `${MENSAGENS.ERRO_GENERICO} (código ${status})`;
}

/**
 * Chamada HTTP única do front-end: sempre devolve { ok, status, dados, erro }
 * e nunca lança, para a tela só decidir o que mostrar.
 */
export async function requisitar(url, { metodo = 'GET', corpo } = {}) {
  let resposta;
  try {
    resposta = await fetch(url, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : undefined,
      body: corpo ? JSON.stringify(corpo) : undefined
    });
  } catch {
    return { ok: false, status: 0, dados: {}, erro: MENSAGENS.ERRO_CONEXAO };
  }
  const dados = await resposta.json().catch(() => ({}));
  const erro = resposta.ok ? '' : descreverFalha(resposta.status, dados);
  return { ok: resposta.ok, status: resposta.status, dados, erro };
}
