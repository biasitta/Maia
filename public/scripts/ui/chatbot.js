import { icone } from './icones.js';
import { perguntarAssistente } from '../services/chatbot.js';
import { EVENTO_ASSISTENTE } from '../services/assistente.js';
import { toast } from './toast.js';

const CHAVE_PENDENTES = 'maia.assistente.pendentes';
const SAUDACAO = 'Olá! Sou a Camila, assistente virtual da Maia. Como posso ajudar hoje?';

function adicionarMensagem(lista, texto, autor) {
  const item = document.createElement('p');
  item.className = `chat__msg chat__msg--${autor}`;
  item.textContent = texto;
  lista.append(item);
  lista.scrollTop = lista.scrollHeight;
  return item;
}

function criarPainel() {
  const painel = document.createElement('section');
  painel.className = 'chat';
  painel.hidden = true;
  painel.setAttribute('role', 'dialog');
  painel.setAttribute('aria-label', 'Assistente virtual Camila');
  painel.innerHTML = `
    <header class="chat__topo"><strong>Camila</strong>
      <button type="button" class="chat__fechar" aria-label="Fechar assistente">${icone('x')}</button></header>
    <div class="chat__lista" role="log" aria-live="polite"></div>
    <form class="chat__form">
      <label class="sr-only" for="chat-entrada">Sua mensagem</label>
      <input class="chat__entrada" id="chat-entrada" autocomplete="off" placeholder="Digite sua mensagem">
      <button class="chat__enviar" type="submit" aria-label="Enviar mensagem">${icone('send')}</button>
    </form>`;
  document.body.append(painel);
  return painel;
}

const lerPendentes = () => JSON.parse(sessionStorage.getItem(CHAVE_PENDENTES) || '[]');
const guardarPendentes = (lista) => sessionStorage.setItem(CHAVE_PENDENTES, JSON.stringify(lista));

/**
 * Painel do assistente, aberto pelo item "Assistente" da barra de navegação.
 * Mensagens que o assistente envia por iniciativa própria não abrem o painel:
 * viram um contador no item da barra, que continua ao trocar de página.
 * @param {{ aoMudarNaoLidas?: (quantidade: number) => void }} opcoes
 */
export function criarChatbot({ aoMudarNaoLidas = () => {} } = {}) {
  const painel = criarPainel();
  const lista = painel.querySelector('.chat__lista');
  const entrada = painel.querySelector('.chat__entrada');
  adicionarMensagem(lista, SAUDACAO, 'camila');
  let contexto = '';
  let naoLidas = 0;
  const definirNaoLidas = (quantidade) => {
    naoLidas = quantidade;
    aoMudarNaoLidas(quantidade);
  };

  lerPendentes().forEach((mensagem) => {
    adicionarMensagem(lista, mensagem.texto, 'camila');
    contexto = mensagem.contexto || contexto;
  });
  definirNaoLidas(lerPendentes().length);

  async function enviar(evento) {
    evento.preventDefault();
    const texto = entrada.value.trim();
    if (!texto) return;
    adicionarMensagem(lista, texto, 'usuario');
    entrada.value = '';
    const aguardando = adicionarMensagem(lista, 'Camila está digitando...', 'camila');
    aguardando.textContent = await perguntarAssistente(texto, contexto);
    lista.scrollTop = lista.scrollHeight;
  }

  let gatilho = null;
  const fechar = () => {
    painel.hidden = true;
    gatilho?.focus();
  };
  painel.querySelector('form').addEventListener('submit', enviar);
  painel.querySelector('.chat__fechar').addEventListener('click', fechar);
  painel.addEventListener('keydown', (e) => e.key === 'Escape' && fechar());

  /** O assistente puxa conversa (por exemplo, depois de um registro difícil no diário). */
  window.addEventListener(EVENTO_ASSISTENTE, ({ detail }) => {
    adicionarMensagem(lista, detail.texto, 'camila');
    contexto = detail.contexto || '';
    if (!painel.hidden) return;
    guardarPendentes([...lerPendentes(), detail]);
    definirNaoLidas(naoLidas + 1);
    toast.sucesso('Você recebeu 1 mensagem da Camila, a assistente. Toque em "Assistente" para ler.');
  });

  return {
    alternar() {
      gatilho = document.activeElement;
      painel.hidden = !painel.hidden;
      if (painel.hidden) return;
      guardarPendentes([]);
      definirNaoLidas(0);
      entrada.focus();
    }
  };
}
