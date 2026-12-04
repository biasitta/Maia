export const EVENTO_ASSISTENTE = 'maia:assistente';

/**
 * Pede ao assistente (chat da barra de navegação) que abra e envie uma mensagem à usuária.
 * É um evento de janela para a feature não precisar conhecer o componente do chat.
 * @param {{ texto: string, contexto?: string }} mensagem
 */
export function enviarMensagemDoAssistente({ texto, contexto = '' }) {
  window.dispatchEvent(new CustomEvent(EVENTO_ASSISTENTE, { detail: { texto, contexto } }));
}
