import { MENSAGENS } from '../constants/textos.js';
import { icone } from '../ui/icones.js';
import { montarRodape } from '../ui/rodape.js';
import { toast } from '../ui/toast.js';
import { abrirModal } from '../ui/modal.js';
import { iniciarTema } from '../services/tema.js';
import { enviarCadastro } from '../services/cadastro.js';
import {
  validarEmail, validarSenha, validarObrigatorio, validarTelefone, validarSemanas,
  validarDataNascimento, validarConsentimento
} from '../utils/validadores.js';

const $ = (id) => document.getElementById(id);
const TOTAL_ETAPAS = 3;
const estado = { etapa: 1, contato: null };

/** Campos validados em cada etapa: [idDoCampo, funçãoValidadora]. */
const REGRAS = {
  1: [
    ['nome', (v) => (v.trim().length >= 3 ? '' : MENSAGENS.NOME_CURTO)],
    ['email', validarEmail],
    ['senha', validarSenha]
  ],
  2: [
    ['data', validarDataNascimento],
    ['semanas', validarSemanas],
    ['telefone', validarTelefone]
  ],
  3: [['consentimento', () => validarConsentimento($('consentimento').checked)]]
};

function mostrarErro(id, mensagem) {
  const campo = $(id);
  const erro = $(`erro-${id}`);
  campo.setAttribute('aria-invalid', String(Boolean(mensagem)));
  erro.innerHTML = mensagem ? `${icone('alert')}<span></span>` : '';
  if (mensagem) erro.querySelector('span').textContent = mensagem;
}

function validarEtapa(etapa) {
  const falhas = REGRAS[etapa].filter(([id, validar]) => {
    const mensagem = validar($(id).value);
    mostrarErro(id, mensagem);
    return Boolean(mensagem);
  });
  if (falhas.length > 0) $(falhas[0][0]).focus();
  return falhas.length === 0;
}

function ligarValidacaoEmTempoReal() {
  Object.values(REGRAS).flat().forEach(([id, validar]) => {
    $(id).addEventListener('blur', () => mostrarErro(id, validar($(id).value)));
  });
}

function mostrarEtapa(etapa) {
  estado.etapa = etapa;
  document.querySelectorAll('.etapa').forEach((e) => (e.hidden = Number(e.dataset.etapa) !== etapa));
  $('indicador-passo').textContent = `Passo ${etapa} de ${TOTAL_ETAPAS}`;
  $('voltar').hidden = etapa === 1;
  $('avancar').textContent = etapa === TOTAL_ETAPAS ? 'Criar conta' : 'Continuar';
  document.querySelector(`.etapa[data-etapa="${etapa}"] input, .etapa[data-etapa="${etapa}"] button`)?.focus();
}

function montarDados() {
  const dados = Object.fromEntries(new FormData($('form-cadastro')));
  if (!estado.contato) return dados;
  return {
    ...dados,
    ContatoNome: estado.contato.nome,
    ContatoEmail: estado.contato.email,
    ContatoTelefone: estado.contato.telefone,
    ContatoParentesco: estado.contato.parentesco
  };
}

function criarFormularioContato() {
  const form = document.createElement('form');
  form.className = 'login-form';
  form.noValidate = true;
  form.innerHTML = `
    <div class="campo"><label for="c-nome">Nome</label><input class="input" id="c-nome" required></div>
    <div class="campo"><label for="c-email">E-mail (a chave de acesso será enviada para ele)</label><input class="input" id="c-email" type="email" required></div>
    <div class="campo"><label for="c-tel">Telefone (opcional)</label><input class="input" id="c-tel" type="tel"></div>
    <div class="campo"><label for="c-parentesco">Parentesco</label><input class="input" id="c-parentesco" placeholder="Mãe, parceiro, amiga..."></div>
    <p class="msg-formulario" role="alert" id="c-msg" data-tipo="erro"></p>
    <div class="flex flex-wrap"><button class="btn btn--secundario" type="button" id="c-cancelar">Cancelar</button>
    <button class="btn" type="submit">Salvar contato</button></div>`;
  return form;
}

function abrirModalContato() {
  const form = criarFormularioContato();
  const modal = abrirModal({ titulo: 'Contato de apoio', conteudo: form });
  form.querySelector('#c-cancelar').addEventListener('click', modal.fechar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = form.querySelector('#c-nome').value;
    const email = form.querySelector('#c-email').value;
    const erro = validarObrigatorio(nome) || validarEmail(email);
    form.querySelector('#c-msg').textContent = erro;
    if (erro) return;
    estado.contato = { nome: nome.trim(), email: email.trim(), telefone: form.querySelector('#c-tel').value, parentesco: form.querySelector('#c-parentesco').value };
    $('resumo-contato').hidden = false;
    $('resumo-contato').innerHTML = `${icone('check')}<span></span>`;
    $('resumo-contato').querySelector('span').textContent = `Contato: ${estado.contato.nome}`;
    $('abrir-contato').textContent = 'Alterar contato de apoio';
    modal.fechar();
  });
}

async function finalizarCadastro() {
  const botao = $('avancar');
  botao.setAttribute('aria-busy', 'true');
  botao.disabled = true;
  const removerCarregando = toast.carregando('Criando sua conta...');
  const resultado = await enviarCadastro(montarDados());
  removerCarregando();
  botao.removeAttribute('aria-busy');
  botao.disabled = false;
  if (!resultado.ok) return toast.erro(resultado.erro || MENSAGENS.ERRO_GENERICO);
  toast.sucesso('Conta criada. Falta confirmar seu e-mail.');
  location.href = resultado.destino;
}

function aoEnviar(evento) {
  evento.preventDefault();
  if (!validarEtapa(estado.etapa)) return;
  if (estado.etapa < TOTAL_ETAPAS) return mostrarEtapa(estado.etapa + 1);
  finalizarCadastro();
}

function configurarMostrarSenha() {
  const botao = $('alternar-senha');
  botao.innerHTML = icone('eye');
  botao.addEventListener('click', () => {
    const oculto = $('senha').type === 'password';
    $('senha').type = oculto ? 'text' : 'password';
    botao.setAttribute('aria-pressed', String(oculto));
    botao.setAttribute('aria-label', oculto ? 'Ocultar senha' : 'Mostrar senha');
    botao.innerHTML = icone(oculto ? 'eye-off' : 'eye');
  });
}

iniciarTema();
montarRodape();
configurarMostrarSenha();
ligarValidacaoEmTempoReal();
mostrarEtapa(1);
$('form-cadastro').addEventListener('submit', aoEnviar);
$('voltar').addEventListener('click', () => mostrarEtapa(estado.etapa - 1));
$('abrir-contato').addEventListener('click', abrirModalContato);
