const SELETOR_FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal acessível: aria-modal, focus trap, ESC e retorno de foco ao gatilho.
 * @param {{ titulo: string, conteudo: HTMLElement, classe?: string, prefixo?: string, aoFechar?: () => void, isFecharAoClicarFora?: boolean }} opcoes
 * @returns {{ fechar: () => void }}
 */
export function abrirModal({ titulo, conteudo, classe = '', prefixo = 'modal', aoFechar, isFecharAoClicarFora = true }) {
  const gatilho = document.activeElement;
  const fundo = document.createElement('div');
  fundo.className = prefixo === 'modal' ? 'modal-fundo' : `${prefixo}-fundo`;
  const modal = document.createElement('div');
  modal.className = `${prefixo} ${classe}`.trim();
  modal.tabIndex = -1;
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-labelledby', 'modal-titulo');
  modal.innerHTML = '<h2 id="modal-titulo"></h2>';
  modal.querySelector('h2').textContent = titulo;
  modal.append(conteudo);
  fundo.append(modal);
  document.body.append(fundo);

  const fechar = () => {
    document.removeEventListener('keydown', aoTeclar);
    fundo.remove();
    gatilho?.focus();
    aoFechar?.();
  };

  function aoTeclar(evento) {
    if (evento.key === 'Escape') return fechar();
    if (evento.key !== 'Tab') return;
    const itens = [...modal.querySelectorAll(SELETOR_FOCAVEIS)];
    if (itens.length === 0) return;
    const primeiro = itens[0];
    const ultimo = itens[itens.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  document.addEventListener('keydown', aoTeclar);
  if (isFecharAoClicarFora) fundo.addEventListener('click', (e) => e.target === fundo && fechar());
  (modal.querySelector(SELETOR_FOCAVEIS) || modal).focus();
  return { fechar };
}
