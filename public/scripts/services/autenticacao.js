import { MENSAGENS } from '../constants/textos.js';

/**
 * Envia as credenciais ao endpoint do perfil.
 * @returns {Promise<{ ok: boolean, redirect?: string, erro?: string }>}
 */
export async function entrar({ perfil, identificador, segredo }) {
  try {
    const resposta = await fetch(perfil.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [perfil.campoIdentificador]: identificador, [perfil.campoSegredo]: segredo })
    });
    const dados = await resposta.json();
    if (resposta.ok && dados.ok) return { ok: true, redirect: dados.redirect };
    return { ok: false, erro: dados.erro || MENSAGENS.ERRO_GENERICO };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}

async function postarJson(url, corpo) {
  try {
    const resposta = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo)
    });
    const dados = await resposta.json();
    return { ok: resposta.ok && dados.ok !== false, erro: dados.erro };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}

export const solicitarCodigoRecuperacao = (email) => postarJson('/cliente/esqueci-senha', { Email: email });

export const redefinirSenha = ({ email, codigo, novaSenha }) =>
  postarJson('/cliente/redefinir-senha', { Email: email, Codigo: codigo, NovaSenha: novaSenha });
