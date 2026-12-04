import { MENSAGENS } from '../constants/textos.js';
import { montarRodape } from '../ui/rodape.js';
import { toast } from '../ui/toast.js';
import { iniciarTema } from '../services/tema.js';

const $ = (id) => document.getElementById(id);
const TAMANHO_CODIGO = 6;
const ESPERA_REENVIO_S = 60;
const email = new URLSearchParams(location.search).get('email') || '';

function criarCampos() {
  const container = $('codigo-campos');
  for (let i = 1; i <= TAMANHO_CODIGO; i += 1) {
    const campo = document.createElement('input');
    campo.className = 'input codigo-campo';
    campo.maxLength = 1;
    campo.inputMode = 'numeric';
    campo.autocomplete = i === 1 ? 'one-time-code' : 'off';
    campo.setAttribute('aria-label', `Dígito ${i} de ${TAMANHO_CODIGO}`);
    container.append(campo);
  }
  return [...container.children];
}

function ligarNavegacaoEntreCampos(campos) {
  campos.forEach((campo, i) => {
    campo.addEventListener('input', () => {
      campo.value = campo.value.replace(/\D/g, '');
      if (campo.value && campos[i + 1]) campos[i + 1].focus();
    });
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'Backspace' && !campo.value && campos[i - 1]) campos[i - 1].focus();
    });
    campo.addEventListener('paste', (e) => {
      const digitos = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, TAMANHO_CODIGO);
      if (!digitos) return;
      e.preventDefault();
      [...digitos].forEach((d, k) => (campos[k].value = d));
      campos[Math.min(digitos.length, TAMANHO_CODIGO - 1)].focus();
    });
  });
}

async function postar(url, corpo) {
  try {
    const resposta = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo)
    });
    const dados = await resposta.json();
    return { ok: resposta.ok && dados.ok, erro: dados.erro, mensagem: dados.mensagem };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}

function iniciarContagem() {
  const botao = $('botao-reenviar');
  let restante = ESPERA_REENVIO_S;
  botao.disabled = true;
  const relogio = setInterval(() => {
    restante -= 1;
    $('texto-contagem').textContent = restante > 0 ? `Você poderá reenviar em ${restante}s` : '';
    if (restante > 0) return;
    clearInterval(relogio);
    botao.disabled = false;
  }, 1000);
}

async function aoReenviar() {
  const resultado = await postar('/cliente/reenviar-codigo', { email });
  if (!resultado.ok) return toast.erro(resultado.erro || MENSAGENS.ERRO_GENERICO);
  toast.sucesso('Enviamos um novo código. Confira também a caixa de spam.');
  $('aviso-email').hidden = true;
  iniciarContagem();
}

async function aoConfirmar(evento, campos) {
  evento.preventDefault();
  const codigo = campos.map((c) => c.value).join('');
  if (codigo.length < TAMANHO_CODIGO) {
    $('msg-formulario').textContent = 'Digite os 6 dígitos do código.';
    $('msg-formulario').dataset.tipo = 'erro';
    return campos.find((c) => !c.value).focus();
  }
  $('botao-confirmar').disabled = true;
  const resultado = await postar('/cliente/verificar', { email, codigoDigitado: codigo });
  $('botao-confirmar').disabled = false;
  if (!resultado.ok) {
    $('msg-formulario').dataset.tipo = 'erro';
    $('msg-formulario').textContent = resultado.erro || 'Código incorreto.';
    return;
  }
  toast.sucesso(resultado.mensagem || 'E-mail confirmado.');
  location.href = '/dashboard';
}

function mostrarAvisoSeEnvioFalhou() {
  if (!new URLSearchParams(location.search).has('emailFalhou')) return;
  $('aviso-email').hidden = false;
  $('aviso-email').textContent = 'Não conseguimos enviar o e-mail agora. Use "Reenviar código" em instantes.';
}

iniciarTema();
montarRodape();
const campos = criarCampos();
ligarNavegacaoEntreCampos(campos);
mostrarAvisoSeEnvioFalhou();
iniciarContagem();
$('form-verificacao').addEventListener('submit', (e) => aoConfirmar(e, campos));
$('botao-reenviar').addEventListener('click', aoReenviar);
campos[0].focus();
