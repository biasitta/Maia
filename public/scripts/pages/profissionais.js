import { icone } from '../ui/icones.js';
import { buscarProfissionais } from '../features/profissionais/api.js';
import { criarImagem } from '../features/profissionais/apresentacao.js';
import { abrirDetalhesProfissional } from '../features/profissionais/modal-detalhes.js';

const TODAS = 'Todas';
const $ = (id) => document.getElementById(id);
const estado = { todos: [], especialidade: TODAS, busca: '' };

function criarCartao(profissional) {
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
  item.querySelector('[data-nota]').textContent = `Nota ${profissional.avaliacao} de 5`;
  item.querySelector('[data-atende]').textContent = `Atendimento: ${profissional.atendimento}`;
  const botao = item.querySelector('button');
  botao.setAttribute('aria-label', `Saiba mais sobre ${profissional.profissional_nome}`);
  botao.addEventListener('click', () => abrirDetalhesProfissional(profissional));
  return item;
}

function filtrar() {
  const termo = estado.busca.trim().toLowerCase();
  return estado.todos.filter((p) => {
    const isEspecialidade = estado.especialidade === TODAS || p.especialidade === estado.especialidade;
    return isEspecialidade && p.profissional_nome.toLowerCase().includes(termo);
  });
}

function renderizarLista() {
  const lista = $('lista-profissionais');
  const encontrados = filtrar();
  $('contagem').textContent = `${encontrados.length} profissional(is) encontrado(s)`;
  lista.replaceChildren(...encontrados.map(criarCartao));
  if (encontrados.length === 0) lista.innerHTML = '<li class="estado-vazio">Nenhum profissional encontrado.</li>';
}

function renderizarFiltros() {
  const especialidades = [TODAS, ...new Set(estado.todos.map((p) => p.especialidade))];
  $('filtros').replaceChildren(
    ...especialidades.map((nome) => {
      const item = document.createElement('li');
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'chip';
      botao.textContent = nome;
      botao.setAttribute('aria-pressed', String(nome === estado.especialidade));
      botao.addEventListener('click', () => {
        estado.especialidade = nome;
        renderizarFiltros();
        renderizarLista();
      });
      item.append(botao);
      return item;
    })
  );
}

async function iniciar() {
  const resposta = await buscarProfissionais();
  if (!resposta.ok) {
    $('lista-profissionais').innerHTML = `<li class="estado-vazio" role="alert"></li>`;
    $('lista-profissionais').firstChild.textContent = resposta.erro;
    return;
  }
  estado.todos = resposta.dados;
  renderizarFiltros();
  renderizarLista();
}

$('busca').addEventListener('input', (e) => {
  estado.busca = e.target.value;
  renderizarLista();
});
iniciar();
