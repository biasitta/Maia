import { NAVEGACAO, ENDPOINT_LOGOUT } from '../constants/navegacao.js';
import { PERFIS } from '../constants/perfis.js';
import { icone } from '../ui/icones.js';
import { montarRodape } from '../ui/rodape.js';
import { criarChatbot } from '../ui/chatbot.js';
import { toast } from '../ui/toast.js';

function criarItem(item, paginaAtual) {
  const li = document.createElement('li');
  const conteudo = `${icone(item.icone)}<span>${item.rotulo}</span>`;
  if (item.href) {
    const atual = item.pagina === paginaAtual;
    li.innerHTML = `<a class="app-nav__item" href="${item.href}"${atual ? ' aria-current="page"' : ''}>${conteudo}</a>`;
    return li;
  }
  li.innerHTML = `<button type="button" class="app-nav__item" data-acao="${item.acao}">${conteudo}</button>`;
  return li;
}

function montarCabecalho({ perfil, pagina }) {
  const destino = document.getElementById('app-cabecalho');
  const itens = NAVEGACAO[perfil] || NAVEGACAO.usuario;
  destino.className = 'app-cabecalho';
  destino.innerHTML = `
    <div class="app-cabecalho__interno">
      <a class="app-marca" href="${itens[0].href}">Maia</a>
      <button type="button" class="app-menu-botao" aria-expanded="false" aria-controls="app-nav">
        ${icone('menu')}<span>Menu</span></button>
      <nav id="app-nav" class="app-nav" aria-label="Navegação principal"><ul></ul></nav>
    </div>`;
  destino.querySelector('ul').append(...itens.map((i) => criarItem(i, pagina)));
  return destino;
}

async function sair() {
  try {
    localStorage.removeItem('tipo');
    await fetch(ENDPOINT_LOGOUT, { method: 'POST' });
  } finally {
    location.href = '/';
  }
}

/** Mostra no item "Assistente" quantas mensagens novas existem (número + texto para leitor de tela). */
function atualizarSeloAssistente(cabecalho, quantidade) {
  const botao = cabecalho.querySelector('[data-acao="assistente"]');
  if (!botao) return;
  botao.querySelector('.app-nav__selo')?.remove();
  botao.removeAttribute('aria-label');
  if (quantidade === 0) return;
  botao.setAttribute('aria-label', `Assistente, ${quantidade} mensagem(ns) nova(s)`);
  botao.insertAdjacentHTML('beforeend', `<span class="app-nav__selo" aria-hidden="true">${quantidade}</span>`);
}

function ligarAcoes(cabecalho) {
  const chat = criarChatbot({ aoMudarNaoLidas: (quantidade) => atualizarSeloAssistente(cabecalho, quantidade) });
  const botaoMenu = cabecalho.querySelector('.app-menu-botao');
  const nav = cabecalho.querySelector('.app-nav');
  botaoMenu.addEventListener('click', () => {
    const aberto = nav.classList.toggle('app-nav--aberta');
    botaoMenu.setAttribute('aria-expanded', String(aberto));
  });
  cabecalho.addEventListener('click', (e) => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (acao === 'assistente') chat.alternar();
    if (acao === 'sair') sair().catch(() => toast.erro('Não foi possível sair agora.'));
  });
}

/** Resolve o perfil real: o contato de apoio usa as mesmas telas em modo leitura. */
function descobrirPerfil() {
  const tipo = localStorage.getItem('tipo');
  const declarado = document.body.dataset.perfil || PERFIS.usuario.id;
  const isUsuarioComum = declarado === PERFIS.usuario.id;
  return isUsuarioComum && tipo === PERFIS.contato_apoio.id ? tipo : declarado;
}

export function iniciarShell() {
  const cabecalho = montarCabecalho({ perfil: descobrirPerfil(), pagina: document.body.dataset.pagina });
  ligarAcoes(cabecalho);
  montarRodape();
}
