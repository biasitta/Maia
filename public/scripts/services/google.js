import { MENSAGENS } from '../constants/textos.js';

const URL_SCRIPT_GOOGLE = 'https://accounts.google.com/gsi/client';

function carregarScriptGoogle() {
  return new Promise((resolver, rejeitar) => {
    if (window.google?.accounts?.id) return resolver();
    const script = document.createElement('script');
    script.src = URL_SCRIPT_GOOGLE;
    script.async = true;
    script.onload = resolver;
    script.onerror = rejeitar;
    document.head.append(script);
  });
}

async function buscarClientId() {
  const resposta = await fetch('/config-publica');
  const { googleClientId } = await resposta.json();
  return googleClientId;
}

async function enviarTokenAoServidor(token) {
  try {
    const resposta = await fetch('/cliente/google-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token })
    });
    const dados = await resposta.json();
    if (resposta.ok) return { ok: true, redirect: dados.redirect };
    return { ok: false, erro: dados.erro || MENSAGENS.ERRO_GENERICO };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}

/**
 * Renderiza o botão oficial do Google. Se não houver client id configurado
 * ou o script não carregar, devolve false e a tela esconde o bloco.
 * @param {{ destino: HTMLElement, aoConcluir: (r: object) => void }} opcoes
 */
export async function montarBotaoGoogle({ destino, aoConcluir }) {
  try {
    const clientId = await buscarClientId();
    if (!clientId) return false;
    await carregarScriptGoogle();
    window.google.accounts.id.initialize({
      client_id: clientId,
      callback: async ({ credential }) => aoConcluir(await enviarTokenAoServidor(credential))
    });
    window.google.accounts.id.renderButton(destino, {
      theme: 'outline',
      size: 'large',
      text: 'signin_with',
      locale: 'pt-BR',
      width: Math.min(destino.clientWidth || 280, 400)
    });
    return true;
  } catch {
    return false;
  }
}
