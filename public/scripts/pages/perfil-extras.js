import { MENSAGENS } from '../constants/textos.js';
import { abrirModal } from '../ui/modal.js';
import { toast } from '../ui/toast.js';
import { isAltoContraste, alternarAltoContraste } from '../services/tema.js';
import { excluirConta, solicitarCodigoSenha, alterarSenha } from '../services/conta.js';
import { validarSenha } from '../utils/validadores.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';

const ROTULO_ATIVO = 'Ativado';
const ROTULO_INATIVO = 'Desativado';

function montarPreferencias(destino) {
  destino.innerHTML = `
    <h2>Preferências de acessibilidade</h2>
    <div class="interruptor">
      <span id="rotulo-contraste">Alto contraste<br><small class="texto-suave">Tema escuro com letras claras para facilitar a leitura.</small></span>
      <span class="flex"><span class="interruptor__estado" id="estado-contraste" aria-hidden="true"></span>
      <button type="button" role="switch" class="interruptor__botao" id="botao-contraste" aria-labelledby="rotulo-contraste"></button></span>
    </div>`;
  const botao = destino.querySelector('#botao-contraste');
  const estado = destino.querySelector('#estado-contraste');
  const atualizar = () => {
    botao.setAttribute('aria-checked', String(isAltoContraste()));
    estado.textContent = isAltoContraste() ? ROTULO_ATIVO : ROTULO_INATIVO;
  };
  botao.addEventListener('click', () => {
    alternarAltoContraste();
    atualizar();
    toast.sucesso(isAltoContraste() ? 'Alto contraste ativado.' : 'Alto contraste desativado.');
  });
  atualizar();
}

function criarFormularioExclusao() {
  const form = document.createElement('form');
  form.className = 'stack';
  form.innerHTML = `
    <p>Esta ação apaga seu diário, mural, chamados e contatos de apoio, e não pode ser desfeita.
    Registros de consultas são mantidos sem identificação, como exige a guarda de prontuários.</p>
    <div class="campo"><label for="senha-exclusao">Digite sua senha para confirmar</label>
      <input class="input" id="senha-exclusao" type="password" autocomplete="current-password" required></div>
    <p class="msg-formulario" role="alert" data-tipo="erro" id="msg-exclusao"></p>
    <div class="flex flex-wrap"><button type="button" class="btn btn--secundario" id="cancelar-exclusao">Cancelar</button>
    <button type="submit" class="btn" id="confirmar-exclusao">Excluir definitivamente</button></div>`;
  return form;
}

function abrirExclusao() {
  const form = criarFormularioExclusao();
  const modal = abrirModal({ titulo: 'Excluir minha conta', conteudo: form });
  form.querySelector('#cancelar-exclusao').addEventListener('click', modal.fechar);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const botao = form.querySelector('#confirmar-exclusao');
    botao.disabled = true;
    const resultado = await excluirConta(form.querySelector('#senha-exclusao').value);
    botao.disabled = false;
    if (!resultado.ok) {
      form.querySelector('#msg-exclusao').textContent = resultado.erro || MENSAGENS.ERRO_GENERICO;
      return;
    }
    location.href = '/';
  });
}

function criarFormularioSenha() {
  const form = document.createElement('form');
  form.className = 'stack';
  form.noValidate = true;
  form.innerHTML = `
    <p data-ajuda>Enviaremos um código de 6 dígitos para o e-mail da sua conta.</p>
    <div class="campo" data-etapa="codigo" hidden><label for="s-codigo">Código recebido por e-mail</label>
      <input class="input" id="s-codigo" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>
    <div class="campo" data-etapa="codigo" hidden><label for="s-nova">Nova senha</label>
      <input class="input" id="s-nova" type="password" autocomplete="new-password"></div>
    <div class="campo" data-etapa="codigo" hidden><label for="s-confirma">Repita a nova senha</label>
      <input class="input" id="s-confirma" type="password" autocomplete="new-password"></div>
    <p class="msg-formulario" id="s-erro" role="alert"></p>
    <div class="linha-acoes"><button type="button" class="btn btn--secundario" data-cancelar>Cancelar</button>
    <button type="submit" class="btn" data-enviar>Enviar código</button></div>`;
  return form;
}

function validarNovaSenha(form) {
  const nova = form.querySelector('#s-nova').value;
  const codigo = form.querySelector('#s-codigo').value.trim();
  if (!/^\d{6}$/.test(codigo)) return 'Digite o código de 6 dígitos.';
  if (validarSenha(nova)) return validarSenha(nova);
  return nova === form.querySelector('#s-confirma').value ? '' : 'As senhas não são iguais.';
}

function abrirAlteracaoSenha() {
  const form = criarFormularioSenha();
  const modal = abrirModal({ titulo: 'Alterar senha', conteudo: form });
  const aviso = form.querySelector('#s-erro');
  const botao = form.querySelector('[data-enviar]');
  let isCodigoEnviado = false;
  form.querySelector('[data-cancelar]').addEventListener('click', modal.fechar);

  async function enviarCodigo() {
    const resposta = await solicitarCodigoSenha();
    if (!resposta.ok) return (aviso.textContent = resposta.erro);
    isCodigoEnviado = true;
    form.querySelectorAll('[data-etapa="codigo"]').forEach((el) => (el.hidden = false));
    form.querySelector('[data-ajuda]').textContent = 'Código enviado. Confira também a caixa de spam. Ele vale por 15 minutos.';
    botao.textContent = 'Alterar senha';
    form.querySelector('#s-codigo').focus();
  }

  async function confirmarTroca() {
    const erro = validarNovaSenha(form);
    if (erro) return (aviso.textContent = erro);
    const resposta = await alterarSenha({
      codigo: form.querySelector('#s-codigo').value.trim(),
      novaSenha: form.querySelector('#s-nova').value
    });
    if (!resposta.ok) return (aviso.textContent = resposta.erro);
    toast.sucesso('Senha alterada com sucesso.');
    modal.fechar();
  }

  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    aviso.textContent = '';
    botao.disabled = true;
    await (isCodigoEnviado ? confirmarTroca() : enviarCodigo());
    botao.disabled = false;
  });
}

function montarSeguranca(destino) {
  destino.innerHTML = `
    <h2>Segurança</h2>
    <p>Para alterar a senha, enviamos um código de confirmação para o seu e-mail.</p>
    <div><button type="button" class="btn btn--secundario" id="abrir-senha" data-edita>Alterar senha</button></div>`;
  destino.querySelector('#abrir-senha').addEventListener('click', abrirAlteracaoSenha);
}

function montarPrivacidade(destino) {
  destino.innerHTML = `
    <h2>Privacidade e dados</h2>
    <p>Seus dados de saúde só são usados para prestar o serviço. Leia a
      <a href="/privacidade">Política de Privacidade</a> para saber como tratamos suas informações.</p>
    <button type="button" class="btn btn--secundario" id="abrir-exclusao" data-edita>Excluir minha conta e meus dados</button>`;
  destino.querySelector('#abrir-exclusao').addEventListener('click', abrirExclusao);
}

export function iniciarExtrasPerfil() {
  const preferencias = document.getElementById('preferencias');
  const privacidade = document.getElementById('privacidade');
  const seguranca = document.getElementById('seguranca');
  if (preferencias) montarPreferencias(preferencias);
  if (seguranca) montarSeguranca(seguranca);
  if (privacidade) montarPrivacidade(privacidade);
  aplicarModoLeitura();
}
