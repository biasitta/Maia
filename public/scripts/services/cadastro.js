import { MENSAGENS } from '../constants/textos.js';

/**
 * Envia o cadastro como formulário (o servidor espera urlencoded e responde com redirecionamento).
 * @returns {Promise<{ ok: boolean, destino?: string, erro?: string }>}
 */
export async function enviarCadastro(dados) {
  try {
    const resposta = await fetch('/cliente/cadastro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(dados)
    });
    if (resposta.ok) return { ok: true, destino: resposta.url };
    return { ok: false, erro: await resposta.text() };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}
