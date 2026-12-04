import { icone } from '../ui/icones.js';

const CHAVE_TIPO = 'tipo';
const PERFIL_SOMENTE_LEITURA = 'contato_apoio';

/** O servidor bloqueia a escrita; isto só ajusta a tela para o contato de apoio. */
export const isSomenteLeitura = () => localStorage.getItem(CHAVE_TIPO) === PERFIL_SOMENTE_LEITURA;

/**
 * Desabilita todo controle marcado com `data-edita` e mostra o aviso de leitura.
 * @returns {boolean} true quando o modo somente leitura está ativo.
 */
export function aplicarModoLeitura(raiz = document) {
  if (!isSomenteLeitura()) return false;
  raiz.querySelectorAll('[data-edita]').forEach((elemento) => {
    elemento.disabled = true;
    elemento.setAttribute('aria-disabled', 'true');
  });
  if (!document.getElementById('aviso-leitura')) {
    const aviso = document.createElement('p');
    aviso.id = 'aviso-leitura';
    aviso.className = 'aviso-leitura';
    aviso.setAttribute('role', 'status');
    aviso.innerHTML = `${icone('eye')}<span>Você está no modo somente leitura: pode ver as informações, mas não alterá-las.</span>`;
    document.getElementById('conteudo')?.prepend(aviso);
  }
  return true;
}
