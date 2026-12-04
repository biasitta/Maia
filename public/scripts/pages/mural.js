import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { formatarDataIso, primeiroNome } from '../utils/datas.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { listarPosts, criarPost, curtirPost, responderPost, buscarPerfil } from '../features/mural/api.js';

const $ = (id) => document.getElementById(id);
const NOME_ANONIMO = 'Anônima';
const CHAVE_CURTIDAS = 'maia.mural.curtidas';
const estado = { nome: NOME_ANONIMO };

const lerCurtidas = () => new Set(JSON.parse(sessionStorage.getItem(CHAVE_CURTIDAS) || '[]'));
const guardarCurtida = (id) => sessionStorage.setItem(CHAVE_CURTIDAS, JSON.stringify([...lerCurtidas(), id]));

function criarResposta(resposta) {
  const item = document.createElement('li');
  item.innerHTML = '<p><strong data-nome></strong> <span class="texto-suave" data-data></span></p><p class="post__texto" data-texto></p>';
  item.querySelector('[data-nome]').textContent = resposta.nome_exibicao;
  item.querySelector('[data-data]').textContent = formatarDataIso(resposta.data_criacao);
  item.querySelector('[data-texto]').textContent = resposta.texto;
  return item;
}

function criarFormResposta(post) {
  const form = document.createElement('form');
  form.className = 'linha-acoes';
  form.innerHTML = `<label class="sr-only" for="resp-${post.id_post}">Sua resposta</label>
    <input class="input" id="resp-${post.id_post}" maxlength="500" placeholder="Escreva uma resposta acolhedora" data-edita>
    <button class="btn btn--secundario" type="submit" data-edita>Responder</button>`;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const campo = form.querySelector('input');
    const texto = campo.value.trim();
    if (!texto) return;
    const resposta = await responderPost(post.id_post, { texto, nome_exibicao: estado.nome });
    if (!resposta.ok) return toast.erro(resposta.erro);
    toast.sucesso('Resposta enviada.');
    carregarPosts();
  });
  return form;
}

function criarBotaoCurtir(post) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'chip';
  botao.dataset.edita = '';
  const jaCurtiu = lerCurtidas().has(post.id_post);
  botao.setAttribute('aria-pressed', String(jaCurtiu));
  botao.disabled = jaCurtiu;
  botao.innerHTML = `${icone('heart')}<span>Apoiar (${post.curtidas || 0})</span>`;
  botao.addEventListener('click', async () => {
    botao.disabled = true;
    const resposta = await curtirPost(post.id_post);
    if (!resposta.ok) return toast.erro(resposta.erro);
    guardarCurtida(post.id_post);
    carregarPosts();
  });
  return botao;
}

function criarPost_(post) {
  const item = document.createElement('li');
  item.className = 'card post';
  item.innerHTML = `
    <div class="post__topo"><strong data-nome></strong><span data-data></span></div>
    <p class="post__texto" data-texto></p>
    <div class="linha-acoes" data-acoes></div>
    <ul class="respostas" data-respostas></ul>`;
  item.querySelector('[data-nome]').textContent = post.nome_exibicao;
  item.querySelector('[data-data]').textContent = formatarDataIso(post.data_criacao);
  item.querySelector('[data-texto]').textContent = post.texto;
  item.querySelector('[data-acoes]').append(criarBotaoCurtir(post));
  item.querySelector('[data-respostas]').append(...(post.respostas || []).map(criarResposta));
  item.append(criarFormResposta(post));
  return item;
}

async function carregarPosts() {
  const lista = $('lista-posts');
  const resposta = await listarPosts();
  if (!resposta.ok) {
    lista.innerHTML = '<li class="estado-vazio" role="alert"></li>';
    lista.firstChild.textContent = resposta.erro;
    return;
  }
  const posts = Array.isArray(resposta.dados) ? resposta.dados : [];
  lista.replaceChildren(...posts.map(criarPost_));
  if (posts.length === 0) lista.innerHTML = '<li class="estado-vazio">Ainda não há relatos. Que tal compartilhar o primeiro?</li>';
  aplicarModoLeitura();
}

async function aoPublicar(evento) {
  evento.preventDefault();
  const texto = $('texto-post').value.trim();
  if (!texto) return toast.erro('Escreva algo antes de publicar.');
  const isAnonimo = $('anonimo').checked;
  const resposta = await criarPost({
    texto,
    e_anonimo: isAnonimo,
    nome_exibicao: isAnonimo ? NOME_ANONIMO : estado.nome
  });
  if (!resposta.ok) return toast.erro(resposta.erro);
  toast.sucesso('Relato publicado.');
  $('form-post').reset();
  carregarPosts();
}

async function iniciar() {
  const perfil = await buscarPerfil();
  if (perfil.ok) estado.nome = primeiroNome(perfil.dados.Nome) || NOME_ANONIMO;
  $('form-post').addEventListener('submit', aoPublicar);
  carregarPosts();
  aplicarModoLeitura();
}

iniciar();
