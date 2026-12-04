import { INSTAGRAM_URL, NOME_PLATAFORMA, RODAPE_LINKS } from '../constants/textos.js';
import { icone } from './icones.js';

/** Rodapé padrão (RF25/RF26), igual em todos os perfis. */
export function montarRodape(destino = document.getElementById('rodape')) {
  if (!destino) return;
  const links = RODAPE_LINKS.map((l) => `<li><a href="${l.href}">${l.rotulo}</a></li>`).join('');
  destino.className = 'rodape';
  destino.innerHTML = `
    <div class="container stack">
      <ul class="rodape__links">${links}
        <li><a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer">
          ${icone('instagram')}<span>Instagram @mmaiabrasil</span>
          <span class="sr-only">(abre em nova aba)</span></a></li>
      </ul>
      <p class="texto-suave">&copy; ${new Date().getFullYear()} ${NOME_PLATAFORMA}. Todos os direitos reservados.</p>
    </div>`;
}
