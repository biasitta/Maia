import { MENSAGENS } from '../constants/textos.js';

/**
 * Envia a mensagem ao servidor, que guarda a chave da IA.
 * @returns {Promise<string>} resposta pronta para exibir.
 */
export async function perguntarAssistente(mensagem) {
  try {
    const resposta = await fetch('/dados/chatbot', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensagem })
    });
    const dados = await resposta.json();
    return dados.resposta || MENSAGENS.ERRO_GENERICO;
  } catch {
    return MENSAGENS.ERRO_CONEXAO;
  }
}
