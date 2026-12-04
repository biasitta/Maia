import { abrirModal } from '../../ui/modal.js';
import { icone } from '../../ui/icones.js';
import { toast } from '../../ui/toast.js';
import { ESTADOS_CHAMADA, TEXTO_ESTADO, TEXTO_QUALIDADE } from './constantes.js';
import { criarChamada } from './chamada-webrtc.js';

const MODELO_SALA = `
  <div class="sala">
    <div class="sala__palco">
      <video class="sala__remoto" id="video-remoto" autoplay playsinline></video>
      <video class="sala__local" id="video-local" autoplay playsinline muted aria-label="Sua câmera"></video>
      <div class="sala__estado" id="sala-estado" role="status" aria-live="polite"></div>
    </div>
    <div class="sala__barra">
      <p class="sala__qualidade" id="sala-qualidade" hidden></p>
      <div class="sala__controles">
        <button type="button" class="tm-botao tm-botao--secundario" id="btn-mic" aria-pressed="true"></button>
        <button type="button" class="tm-botao tm-botao--secundario" id="btn-cam" aria-pressed="true"></button>
        <button type="button" class="tm-botao tm-botao--secundario" id="btn-tela" aria-pressed="false" hidden></button>
        <button type="button" class="tm-botao tm-botao--perigo" id="btn-encerrar"></button>
      </div>
    </div>
    <section class="sala__chat" aria-label="Conversa da consulta">
      <div class="sala__mensagens" id="chat-lista" role="log" aria-live="polite"></div>
      <form class="sala__chat-form" id="chat-form">
        <label class="tm-oculto" for="chat-texto">Mensagem</label>
        <input class="tm-campo" id="chat-texto" maxlength="1000" autocomplete="off" placeholder="Escreva uma mensagem">
        <button class="tm-botao" type="submit" aria-label="Enviar mensagem">${icone('send')}</button>
      </form>
    </section>
  </div>`;

function rotuloBotao(nomeIcone, texto) {
  return `${icone(nomeIcone)}<span>${texto}</span>`;
}

function criarElementoSala() {
  const raiz = document.createElement('div');
  raiz.innerHTML = MODELO_SALA;
  raiz.querySelector('#btn-mic').innerHTML = rotuloBotao('mic', 'Microfone');
  raiz.querySelector('#btn-cam').innerHTML = rotuloBotao('video', 'Câmera');
  raiz.querySelector('#btn-tela').innerHTML = rotuloBotao('monitor-up', 'Compartilhar tela');
  raiz.querySelector('#btn-encerrar').innerHTML = rotuloBotao('phone-off', 'Encerrar');
  return raiz;
}

function mostrarEstado(raiz, estado, detalhe) {
  const isCarregando = [ESTADOS_CHAMADA.PREPARANDO, ESTADOS_CHAMADA.CONECTANDO, ESTADOS_CHAMADA.AGUARDANDO, ESTADOS_CHAMADA.RECONECTANDO].includes(estado);
  const caixa = raiz.querySelector('#sala-estado');
  caixa.hidden = estado === ESTADOS_CHAMADA.CONECTADO;
  caixa.innerHTML = `${icone(isCarregando ? 'loader' : 'alert', isCarregando ? 'icone--girando' : '')}<span></span>`;
  caixa.querySelector('span').textContent = detalhe || TEXTO_ESTADO[estado];
}

function mostrarQualidade(raiz, nivel) {
  const el = raiz.querySelector('#sala-qualidade');
  el.hidden = false;
  el.dataset.nivel = nivel;
  el.innerHTML = `${icone('signal')}<span></span>`;
  el.querySelector('span').textContent = TEXTO_QUALIDADE[nivel];
}

function adicionarMensagem(raiz, { texto, isMinha }, nomeOutro) {
  const lista = raiz.querySelector('#chat-lista');
  const item = document.createElement('p');
  item.className = `sala__msg ${isMinha ? 'sala__msg--minha' : ''}`;
  item.textContent = `${isMinha ? 'Você' : nomeOutro}: ${texto}`;
  lista.append(item);
  lista.scrollTop = lista.scrollHeight;
}

function ligarControle(botao, { icones, textos }, alternar) {
  botao.addEventListener('click', () => {
    const isLigado = alternar();
    botao.setAttribute('aria-pressed', String(isLigado));
    botao.innerHTML = rotuloBotao(isLigado ? icones[0] : icones[1], isLigado ? textos[0] : textos[1]);
  });
}

function atualizarBotaoTela(raiz, isCompartilhando, stream) {
  const botao = raiz.querySelector('#btn-tela');
  botao.setAttribute('aria-pressed', String(isCompartilhando));
  botao.innerHTML = isCompartilhando ? rotuloBotao('monitor-x', 'Parar de compartilhar') : rotuloBotao('monitor-up', 'Compartilhar tela');
  raiz.querySelector('#video-local').srcObject = stream;
  raiz.querySelector('#video-local').classList.toggle('sala__local--tela', isCompartilhando);
}

/**
 * Abre a sala de vídeo de uma consulta. Usuária e profissional entram pela mesma sala
 * (o id da consulta). Devolve uma Promise resolvida quando a chamada termina.
 * @param {{ consulta: { id_agendamento: number, outro_nome: string }, papel: string }} dados
 */
export function abrirSalaVideo({ consulta, papel }) {
  const raiz = criarElementoSala();
  const nomeOutro = consulta.outro_nome || 'Outra pessoa';
  const $ = (seletor) => raiz.querySelector(seletor);
  let chamada = null;

  return new Promise((resolver) => {
    const modal = abrirModal({
      titulo: `Consulta com ${consulta.outro_nome}`,
      conteudo: raiz,
      classe: 'tm-modal--sala',
      prefixo: 'tm-modal',
      isFecharAoClicarFora: false,
      aoFechar: () => {
        chamada?.encerrar();
        resolver();
      }
    });

    chamada = criarChamada({
      idConsulta: consulta.id_agendamento,
      papel,
      aoMudarEstado: (estado, detalhe) => mostrarEstado(raiz, estado, detalhe),
      aoStreamLocal: (stream, aviso) => {
        $('#video-local').srcObject = stream;
        if (aviso) toast.erro(aviso);
      },
      aoStreamRemoto: (stream) => ($('#video-remoto').srcObject = stream),
      aoQualidade: (nivel) => mostrarQualidade(raiz, nivel),
      aoChat: (mensagem) => adicionarMensagem(raiz, mensagem, nomeOutro),
      aoCompartilhar: (isCompartilhando, stream) => atualizarBotaoTela(raiz, isCompartilhando, stream)
    });

    ligarControle($('#btn-mic'), { icones: ['mic', 'mic-off'], textos: ['Microfone', 'Microfone desligado'] }, chamada.alternarMicrofone);
    ligarControle($('#btn-cam'), { icones: ['video', 'video-off'], textos: ['Câmera', 'Câmera desligada'] }, chamada.alternarCamera);
    if (navigator.mediaDevices?.getDisplayMedia) $('#btn-tela').hidden = false;
    $('#btn-tela').addEventListener('click', async () => {
      const resultado = await chamada.compartilharTela();
      if (!resultado.ok) toast.erro(resultado.erro);
    });
    $('#btn-encerrar').addEventListener('click', modal.fechar);
    $('#chat-form').addEventListener('submit', async (evento) => {
      evento.preventDefault();
      const campo = $('#chat-texto');
      const texto = campo.value.trim();
      if (!texto) return;
      campo.value = '';
      const resposta = await chamada.enviarChat(texto);
      if (!resposta.ok) toast.erro(resposta.erro);
    });

    window.addEventListener('pagehide', () => chamada.encerrar(), { once: true });
    chamada.iniciar();
  });
}
