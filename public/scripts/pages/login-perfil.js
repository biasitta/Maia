import { PERFIS, ROTA_LOGIN_POR_PERFIL } from '../constants/perfis.js';
import { MENSAGENS } from '../constants/textos.js';
import { icone } from '../ui/icones.js';
import { montarRodape } from '../ui/rodape.js';
import { toast } from '../ui/toast.js';
import { abrirModal } from '../ui/modal.js';
import { iniciarTema } from '../services/tema.js';
import { montarBotaoGoogle } from '../services/google.js';
import { entrar, solicitarCodigoRecuperacao, redefinirSenha } from '../services/autenticacao.js';
import { validarEmail, validarObrigatorio, validarSenha } from '../utils/validadores.js';

const $ = (id) => document.getElementById(id);

function descobrirPerfil() {
  const entrada = Object.entries(ROTA_LOGIN_POR_PERFIL).find(([, rota]) => rota === location.pathname);
  return PERFIS[entrada ? entrada[0] : 'usuario'];
}

function mostrarErroCampo(idCampo, mensagem) {
  const campo = $(idCampo);
  const erro = $(`erro-${idCampo}`);
  campo.setAttribute('aria-invalid', String(Boolean(mensagem)));
  erro.innerHTML = mensagem ? `${icone('alert')}<span></span>` : '';
  if (mensagem) erro.querySelector('span').textContent = mensagem;
}

function validarFormulario() {
  const erroId = validarEmail($('identificador').value);
  const segredo = $('segredo').value;
  const erroSegredo = validarObrigatorio(segredo);
  mostrarErroCampo('identificador', erroId);
  mostrarErroCampo('segredo', erroSegredo);
  return !erroId && !erroSegredo;
}

function definirCarregando(isCarregando) {
  const botao = $('botao-entrar');
  botao.setAttribute('aria-busy', String(isCarregando));
  botao.disabled = isCarregando;
  botao.textContent = isCarregando ? MENSAGENS.LOGIN_CARREGANDO : 'Entrar';
}

function configurarMostrarSenha() {
  const botao = $('alternar-senha');
  botao.innerHTML = `${icone('eye')}`;
  botao.addEventListener('click', () => {
    const oculto = $('segredo').type === 'password';
    $('segredo').type = oculto ? 'text' : 'password';
    botao.setAttribute('aria-pressed', String(oculto));
    botao.setAttribute('aria-label', oculto ? 'Ocultar senha' : 'Mostrar senha');
    botao.innerHTML = icone(oculto ? 'eye-off' : 'eye');
  });
}

async function aoEnviar(evento, perfil) {
  evento.preventDefault();
  $('msg-formulario').innerHTML = '';
  if (!validarFormulario()) return;

  definirCarregando(true);
  const resultado = await entrar({
    perfil,
    identificador: $('identificador').value.trim(),
    segredo: $('segredo').value.trim()
  });
  definirCarregando(false);

  if (!resultado.ok) {
    $('msg-formulario').dataset.tipo = 'erro';
    $('msg-formulario').innerHTML = `${icone('alert')}<span></span>`;
    $('msg-formulario').querySelector('span').textContent = resultado.erro;
    return;
  }
  registrarTipoDeAcesso(perfil);
  toast.sucesso(MENSAGENS.LOGIN_SUCESSO);
  location.href = resultado.redirect || perfil.destinoPadrao;
}

/** As telas compartilhadas usam este valor só para ajustar a interface; o servidor é quem bloqueia. */
function registrarTipoDeAcesso(perfil) {
  if (perfil.id === 'contato_apoio') localStorage.setItem('tipo', perfil.id);
  else localStorage.removeItem('tipo');
}

function abrirRecuperacaoSenha() {
  const conteudo = document.createElement('form');
  conteudo.className = 'login-form';
  conteudo.noValidate = true;
  conteudo.innerHTML = `
    <div class="campo"><label for="rec-email">E-mail cadastrado</label>
      <input class="input" id="rec-email" type="email" autocomplete="email" required></div>
    <div class="campo" id="bloco-codigo" hidden><label for="rec-codigo">Código recebido por e-mail</label>
      <input class="input" id="rec-codigo" inputmode="numeric" autocomplete="one-time-code"></div>
    <div class="campo" id="bloco-nova" hidden><label for="rec-nova">Nova senha</label>
      <input class="input" id="rec-nova" type="password" autocomplete="new-password"></div>
    <p class="msg-formulario" role="alert" id="rec-msg"></p>
    <button class="btn" type="submit" id="rec-botao">Enviar código</button>`;
  const modal = abrirModal({ titulo: 'Recuperar senha', conteudo });
  let etapa = 1;

  conteudo.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = conteudo.querySelector('#rec-email').value.trim();
    const aviso = conteudo.querySelector('#rec-msg');
    aviso.dataset.tipo = 'erro';
    if (validarEmail(email)) return (aviso.textContent = MENSAGENS.EMAIL_INVALIDO);

    if (etapa === 1) {
      const r = await solicitarCodigoRecuperacao(email);
      if (!r.ok) return (aviso.textContent = r.erro || MENSAGENS.ERRO_GENERICO);
      conteudo.querySelector('#bloco-codigo').hidden = false;
      conteudo.querySelector('#bloco-nova').hidden = false;
      conteudo.querySelector('#rec-botao').textContent = 'Redefinir senha';
      aviso.textContent = '';
      etapa = 2;
      return conteudo.querySelector('#rec-codigo').focus();
    }
    const novaSenha = conteudo.querySelector('#rec-nova').value;
    const erroSenha = validarSenha(novaSenha);
    if (erroSenha) return (aviso.textContent = erroSenha);
    const r = await redefinirSenha({ email, codigo: conteudo.querySelector('#rec-codigo').value.trim(), novaSenha });
    if (!r.ok) return (aviso.textContent = r.erro || MENSAGENS.ERRO_GENERICO);
    toast.sucesso('Senha redefinida. Entre com a nova senha.');
    modal.fechar();
  });
}

function preencherPerfil(perfil) {
  document.title = `${perfil.nome} | Mmaia Brasil`;
  $('titulo-form').textContent = perfil.id === 'contato_apoio' ? 'Acessar' : 'Login';
  $('icone-perfil').innerHTML = icone(perfil.icone);
  $('titulo-login').textContent = perfil.titulo;
  $('texto-boasvindas').textContent = perfil.boasVindas;
  $('rotulo-identificador').textContent = perfil.rotulos.identificador;
  $('rotulo-segredo').textContent = perfil.rotulos.segredo;
  $('botao-criar-conta').hidden = !perfil.permiteCadastro;
  $('link-esqueci').hidden = !perfil.permiteRecuperarSenha;
  if (!perfil.segredoEhSenha) {
    $('segredo').type = 'text';
    $('segredo').autocomplete = 'off';
    $('alternar-senha').hidden = true;
  }
}

const LOGO_GOOGLE = `<svg class="logo-google" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.5 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z"/><path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>`;

/** Mostra um botão equivalente quando o botão oficial do Google não está disponível. */
function mostrarGoogleAlternativo() {
  $('google-slot').innerHTML = `<button type="button" class="btn-google">${LOGO_GOOGLE}<span>Continuar com Google</span></button>`;
  $('google-slot').querySelector('button').addEventListener('click', () =>
    toast.erro('O login com Google ainda não está disponível. Entre com e-mail e senha.')
  );
}

async function configurarGoogle(perfil) {
  if (!perfil.permiteGoogle) return;
  $('bloco-google').hidden = false;
  const disponivel = await montarBotaoGoogle({
    destino: $('google-slot'),
    aoConcluir: (r) => {
      if (!r.ok) return toast.erro(r.erro);
      registrarTipoDeAcesso(perfil);
      location.href = r.redirect || perfil.destinoPadrao;
    }
  });
  if (!disponivel) mostrarGoogleAlternativo();
}

iniciarTema();
const perfil = descobrirPerfil();
preencherPerfil(perfil);
configurarMostrarSenha();
montarRodape();
configurarGoogle(perfil);
$('form-login').addEventListener('submit', (e) => aoEnviar(e, perfil));
$('link-esqueci').addEventListener('click', (e) => {
  e.preventDefault();
  abrirRecuperacaoSenha();
});
