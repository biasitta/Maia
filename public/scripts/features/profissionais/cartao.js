import { icone } from '../../ui/icones.js';
import { criarImagem } from './apresentacao.js';
import { abrirDetalhesProfissional } from './modal-detalhes.js';

/** Cartão padrão de profissional, usado na lista e no painel. */
export function criarCartaoProfissional(profissional) {
  const item = document.createElement('li');
  item.className = 'card stack';
  item.innerHTML = `
    <div class="cartao-titulo"><div data-foto></div><div>
      <h3 data-nome></h3><p class="texto-suave" data-esp></p></div></div>
    <p class="badge" data-nota></p>
    <p data-atende></p>
    <button type="button" class="btn btn--secundario">${icone('arrow')}<span>Saiba mais</span></button>`;
  item.querySelector('[data-foto]').replaceWith(criarImagem(profissional));
  item.querySelector('[data-nome]').textContent = profissional.profissional_nome;
  item.querySelector('[data-esp]').textContent = profissional.especialidade;
  const total = Number(profissional.total_avaliacoes) || 0;
  item.querySelector('[data-nota]').textContent = `Nota ${profissional.avaliacao} de 5${total > 0 ? ` (${total} avaliação(ões))` : ''}`;
  item.querySelector('[data-atende]').textContent = `Atendimento: ${profissional.atendimento}`;
  const botao = item.querySelector('button');
  botao.setAttribute('aria-label', `Saiba mais sobre ${profissional.profissional_nome}`);
  botao.addEventListener('click', () => abrirDetalhesProfissional(profissional));
  return item;
}
