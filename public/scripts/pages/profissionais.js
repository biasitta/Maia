import { buscarProfissionais } from '../features/profissionais/api.js';
import { criarCartaoProfissional } from '../features/profissionais/index.js';

const TODAS = 'Todas';
const $ = (id) => document.getElementById(id);
const estado = { todos: [], especialidade: TODAS, busca: '' };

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
  lista.replaceChildren(...encontrados.map(criarCartaoProfissional));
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
