import { icone } from '../../ui/icones.js';
import { NOTA_MAXIMA } from './constantes.js';

const formatarMedia = (media) => String(media.toFixed(1)).replace('.', ',');

function criarComentario({ nota, comentario, data }) {
  const item = document.createElement('li');
  item.className = 'avaliacao-comentario';
  item.innerHTML = '<p><strong data-nota></strong> <span class="avaliacao-data" data-data></span></p><p data-texto></p>';
  item.querySelector('[data-nota]').textContent = `${nota} de ${NOTA_MAXIMA}`;
  item.querySelector('[data-data]').textContent = data;
  item.querySelector('[data-texto]').textContent = comentario;
  return item;
}

/**
 * Bloco com a nota média, o total e os comentários recentes de um profissional.
 * @param {{ media: number|null, total: number, recentes: object[] }} resumo
 */
export function criarResumoAvaliacoes(resumo) {
  const bloco = document.createElement('section');
  bloco.className = 'resumo-avaliacoes';
  bloco.setAttribute('aria-label', 'Avaliações de pacientes');
  bloco.innerHTML = '<h3>Avaliações de pacientes</h3><p data-media></p><ul class="avaliacao-lista"></ul>';
  const textoMedia = bloco.querySelector('[data-media]');
  if (!resumo.total) {
    textoMedia.textContent = 'Este profissional ainda não recebeu avaliações.';
    return bloco;
  }
  textoMedia.innerHTML = `${icone('star', 'avaliacao-estrela')}<strong data-n></strong> <span data-t></span>`;
  textoMedia.querySelector('[data-n]').textContent = `${formatarMedia(resumo.media)} de ${NOTA_MAXIMA}`;
  textoMedia.querySelector('[data-t]').textContent = `(${resumo.total} avaliação(ões))`;
  bloco.querySelector('ul').append(...resumo.recentes.map(criarComentario));
  return bloco;
}
