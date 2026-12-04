import { PAPEIS, ESTADOS_CHAMADA, QUALIDADE } from './constantes.js';
import { buscarConfiguracaoRtc, enviarSinal, lerSinais } from './api-telemedicina.js';
import { obterMidiaLocal } from './midia-local.js';
import { classificarQualidade } from './qualidade.js';

const INTERVALO_LEITURA_MS = 1200;
const INTERVALO_PRONTO_MS = 20000;
const INTERVALO_QUALIDADE_MS = 3000;
const PRONTO_VALIDADE_S = 60;
const FALHAS_SEGUIDAS_LIMITE = 6;

/**
 * Chamada de vídeo 1:1. A sinalização passa pelo servidor (polling HTTP) porque o
 * deploy é serverless e não mantém WebSocket. O profissional é quem faz a oferta;
 * a usuária avisa que está "pronta" e responde.
 * @param {{ idConsulta: number, papel: string, aoMudarEstado: Function, aoStreamLocal: Function,
 *           aoStreamRemoto: Function, aoQualidade: Function, aoChat: Function }} opcoes
 */
export function criarChamada(opcoes) {
  const { idConsulta, papel } = opcoes;
  const estado = { cursor: 0, conexao: null, rodada: null, local: null, config: null, ativa: false, falhas: 0, candidatosPendentes: [], chatVistos: new Set(), tela: null };
  const temporizadores = [];

  const mudar = (novo, detalhe) => opcoes.aoMudarEstado(novo, detalhe);
  const enviar = (tipo, payload) => enviarSinal({ idConsulta, tipo, payload });

  function criarConexao() {
    fecharConexao();
    const conexao = new RTCPeerConnection(estado.config);
    estado.local.getTracks().forEach((faixa) => conexao.addTrack(faixa, estado.local));
    if (papel === PAPEIS.PROFISSIONAL) pedirMidiaQueFalta(conexao);
    conexao.onicecandidate = ({ candidate }) => candidate && enviar('ice', { rodada: estado.rodada, candidato: candidate.toJSON() });
    conexao.ontrack = ({ streams }) => opcoes.aoStreamRemoto(streams[0]);
    conexao.onconnectionstatechange = () => tratarEstadoConexao(conexao.connectionState);
    estado.conexao = conexao;
    estado.candidatosPendentes = [];
    return conexao;
  }

  /** Sem câmera ou microfone locais, ainda dá para receber o da outra pessoa. */
  function pedirMidiaQueFalta(conexao) {
    ['audio', 'video'].forEach((tipo) => {
      const isPresente = estado.local.getTracks().some((faixa) => faixa.kind === tipo);
      if (!isPresente) conexao.addTransceiver(tipo, { direction: 'recvonly' });
    });
  }

  function tratarEstadoConexao(situacao) {
    if (situacao === 'connected') return mudar(ESTADOS_CHAMADA.CONECTADO);
    if (situacao === 'disconnected') return mudar(ESTADOS_CHAMADA.RECONECTANDO);
    if (situacao !== 'failed') return;
    fecharConexao();
    mudar(ESTADOS_CHAMADA.AGUARDANDO, 'A conexão caiu. Tentando reconectar.');
    if (papel === PAPEIS.USUARIO) enviar('pronto', {});
  }

  function fecharConexao() {
    estado.conexao?.close();
    estado.conexao = null;
    opcoes.aoStreamRemoto(null);
  }

  async function iniciarOferta() {
    estado.rodada = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    mudar(ESTADOS_CHAMADA.CONECTANDO);
    const conexao = criarConexao();
    await conexao.setLocalDescription(await conexao.createOffer());
    await enviar('offer', { rodada: estado.rodada, sdp: conexao.localDescription.toJSON() });
  }

  async function aplicarCandidatosPendentes() {
    const pendentes = estado.candidatosPendentes;
    estado.candidatosPendentes = [];
    await Promise.all(pendentes.map((c) => estado.conexao.addIceCandidate(c)));
  }

  async function responderOferta({ rodada, sdp }) {
    estado.rodada = rodada;
    mudar(ESTADOS_CHAMADA.CONECTANDO);
    const conexao = criarConexao();
    await conexao.setRemoteDescription(sdp);
    await aplicarCandidatosPendentes();
    await conexao.setLocalDescription(await conexao.createAnswer());
    await enviar('answer', { rodada, sdp: conexao.localDescription.toJSON() });
  }

  async function receberResposta({ rodada, sdp }) {
    const conexao = estado.conexao;
    if (!conexao || rodada !== estado.rodada || conexao.signalingState !== 'have-local-offer') return;
    await conexao.setRemoteDescription(sdp);
    await aplicarCandidatosPendentes();
  }

  async function receberCandidato({ rodada, candidato }) {
    if (rodada !== estado.rodada) return;
    if (estado.conexao?.remoteDescription) return estado.conexao.addIceCandidate(candidato);
    estado.candidatosPendentes.push(candidato);
  }

  function registrarChat(sinal) {
    if (estado.chatVistos.has(sinal.id)) return;
    estado.chatVistos.add(sinal.id);
    opcoes.aoChat({ id: sinal.id, texto: sinal.payload, isMinha: sinal.remetente === papel });
  }

  /** Mantém só o que importa: a última oferta/“pronto” válidos e o chat completo. */
  function escolherSinais(sinais) {
    const ultimoPronto = sinais.filter((s) => s.tipo === 'pronto').pop();
    const ultimaOferta = sinais.filter((s) => s.tipo === 'offer').pop();
    return sinais.filter((s) => {
      if (s.tipo === 'pronto') return s === ultimoPronto && s.idade_s <= PRONTO_VALIDADE_S;
      if (s.tipo === 'offer') return s === ultimaOferta && s.idade_s <= PRONTO_VALIDADE_S;
      return true;
    });
  }

  async function tratarSinal(sinal) {
    if (sinal.tipo === 'chat') return registrarChat(sinal);
    if (sinal.tipo === 'bye') return tratarSaidaDoOutro();
    const dados = JSON.parse(sinal.payload);
    if (sinal.tipo === 'pronto' && papel === PAPEIS.PROFISSIONAL) return iniciarOferta();
    if (sinal.tipo === 'offer' && papel === PAPEIS.USUARIO) return responderOferta(dados);
    if (sinal.tipo === 'answer') return receberResposta(dados);
    if (sinal.tipo === 'ice') return receberCandidato(dados);
  }

  function tratarSaidaDoOutro() {
    fecharConexao();
    mudar(ESTADOS_CHAMADA.AGUARDANDO, 'A outra pessoa saiu da sala.');
    if (papel === PAPEIS.USUARIO) enviar('pronto', {});
  }

  async function lerEProcessar() {
    if (!estado.ativa) return;
    const resposta = await lerSinais({ idConsulta, depois: estado.cursor });
    if (!resposta.ok) return registrarFalha(resposta.erro);
    estado.falhas = 0;
    const { sinais } = resposta.dados;
    if (sinais.length > 0) estado.cursor = sinais[sinais.length - 1].id;
    for (const sinal of escolherSinais(sinais)) {
      try {
        await tratarSinal(sinal);
      } catch {
        mudar(ESTADOS_CHAMADA.AGUARDANDO, 'Não foi possível negociar a conexão. Tentando de novo.');
      }
    }
  }

  function registrarFalha(erro) {
    estado.falhas += 1;
    if (estado.falhas >= FALHAS_SEGUIDAS_LIMITE) mudar(ESTADOS_CHAMADA.ERRO, erro);
  }

  async function medirQualidade() {
    if (!estado.conexao || estado.conexao.connectionState !== 'connected') return;
    const relatorio = await estado.conexao.getStats();
    opcoes.aoQualidade(classificarQualidade(relatorio) || QUALIDADE.REGULAR);
  }

  function agendar(funcao, intervalo) {
    temporizadores.push(setInterval(() => funcao().catch(() => {}), intervalo));
  }

  async function iniciar() {
    mudar(ESTADOS_CHAMADA.PREPARANDO);
    const midia = await obterMidiaLocal();
    if (!midia.ok) return mudar(ESTADOS_CHAMADA.ERRO, midia.erro);
    const rtc = await buscarConfiguracaoRtc();
    if (!rtc.ok) return mudar(ESTADOS_CHAMADA.ERRO, rtc.erro);

    estado.local = midia.stream;
    estado.config = rtc.dados;
    estado.ativa = true;
    opcoes.aoStreamLocal(midia.stream, midia.aviso);
    mudar(ESTADOS_CHAMADA.AGUARDANDO);

    if (papel === PAPEIS.USUARIO) await enviar('pronto', {});
    await lerEProcessar();
    agendar(lerEProcessar, INTERVALO_LEITURA_MS);
    agendar(medirQualidade, INTERVALO_QUALIDADE_MS);
    if (papel === PAPEIS.USUARIO) agendar(async () => estado.conexao?.connectionState === 'connected' || enviar('pronto', {}), INTERVALO_PRONTO_MS);
  }

  function acharEnvioDeVideo() {
    return estado.conexao?.getSenders().find((envio) => envio.track?.kind === 'video');
  }

  async function pararCompartilhamento() {
    const envio = acharEnvioDeVideo();
    const camera = estado.local.getVideoTracks()[0];
    estado.tela?.getTracks().forEach((faixa) => faixa.stop());
    estado.tela = null;
    if (envio && camera) await envio.replaceTrack(camera);
    opcoes.aoCompartilhar(false, estado.local);
  }

  /** Troca a câmera pela tela sem renegociar a chamada. @returns {Promise<{ ok: boolean, erro?: string }>} */
  async function compartilharTela() {
    if (estado.tela) return pararCompartilhamento().then(() => ({ ok: true }));
    const envio = acharEnvioDeVideo();
    if (!envio) return { ok: false, erro: 'Para compartilhar a tela, a câmera precisa estar disponível e a outra pessoa conectada.' };
    try {
      estado.tela = await navigator.mediaDevices.getDisplayMedia({ video: true });
    } catch {
      return { ok: false, erro: 'O compartilhamento de tela foi cancelado ou bloqueado.' };
    }
    const faixaTela = estado.tela.getVideoTracks()[0];
    faixaTela.addEventListener('ended', pararCompartilhamento);
    await envio.replaceTrack(faixaTela);
    opcoes.aoCompartilhar(true, estado.tela);
    return { ok: true };
  }

  function alternarFaixa(tipo) {
    const faixa = estado.local?.getTracks().find((f) => f.kind === tipo);
    if (!faixa) return false;
    faixa.enabled = !faixa.enabled;
    return faixa.enabled;
  }

  async function enviarChat(texto) {
    const resposta = await enviar('chat', texto);
    if (!resposta.ok) return resposta;
    estado.chatVistos.add(resposta.dados.id);
    opcoes.aoChat({ id: resposta.dados.id, texto, isMinha: true });
    return resposta;
  }

  function encerrar() {
    if (!estado.ativa) return;
    estado.ativa = false;
    temporizadores.forEach(clearInterval);
    enviar('bye', {});
    fecharConexao();
    estado.tela?.getTracks().forEach((faixa) => faixa.stop());
    estado.local?.getTracks().forEach((faixa) => faixa.stop());
    mudar(ESTADOS_CHAMADA.ENCERRADA);
  }

  return {
    iniciar,
    encerrar,
    enviarChat,
    compartilharTela,
    alternarMicrofone: () => alternarFaixa('audio'),
    alternarCamera: () => alternarFaixa('video')
  };
}
