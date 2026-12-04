import { CONTEUDOS } from '../constants/conteudo.js';
import { montarRodape } from '../ui/rodape.js';
import { iniciarTema } from '../services/tema.js';

function criarSecao({ titulo, texto }) {
  const secao = document.createElement('section');
  secao.innerHTML = '<h2></h2><p></p>';
  secao.querySelector('h2').textContent = titulo;
  secao.querySelector('p').textContent = texto;
  return secao;
}

function renderizar(conteudo) {
  document.title = `${conteudo.titulo} | Mmaia Brasil`;
  const artigo = document.getElementById('artigo');
  artigo.innerHTML = '<header><h1></h1><p class="texto-suave" data-resumo></p></header><p class="badge" data-aviso></p>';
  artigo.querySelector('h1').textContent = conteudo.titulo;
  artigo.querySelector('[data-resumo]').textContent = conteudo.resumo;
  artigo.querySelector('[data-aviso]').textContent = conteudo.aviso;
  artigo.append(...conteudo.secoes.map(criarSecao));
  artigo.insertAdjacentHTML('beforeend', '<p><a href="javascript:history.back()">Voltar</a></p>');
}

iniciarTema();
montarRodape();
renderizar(CONTEUDOS[location.pathname] || CONTEUDOS['/direitos-maternos']);
