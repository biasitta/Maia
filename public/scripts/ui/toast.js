import { TOAST_DURACAO_MS } from '../constants/textos.js';
import { icone } from './icones.js';

const ICONE_POR_TIPO = { sucesso: 'check', erro: 'alert', carregando: 'loader' };

function obterContainer() {
  let container = document.getElementById('toasts');
  if (container) return container;
  container = document.createElement('div');
  container.id = 'toasts';
  container.className = 'toasts';
  container.setAttribute('role', 'status');
  container.setAttribute('aria-live', 'polite');
  document.body.append(container);
  return container;
}

/**
 * Serviço único de feedback. O texto sempre acompanha o ícone, então a
 * informação nunca depende só da cor.
 * @returns {() => void} função para remover o toast (útil em "carregando").
 */
export function mostrarToast({ tipo = 'sucesso', mensagem, persistente = false }) {
  const toast = document.createElement('div');
  toast.className = `toast toast--${tipo}`;
  toast.innerHTML = `${icone(ICONE_POR_TIPO[tipo])}<span></span>`;
  toast.querySelector('span').textContent = mensagem;
  obterContainer().append(toast);

  const remover = () => toast.remove();
  if (!persistente) setTimeout(remover, TOAST_DURACAO_MS);
  return remover;
}

export const toast = {
  sucesso: (mensagem) => mostrarToast({ tipo: 'sucesso', mensagem }),
  erro: (mensagem) => mostrarToast({ tipo: 'erro', mensagem }),
  carregando: (mensagem) => mostrarToast({ tipo: 'carregando', mensagem, persistente: true })
};
