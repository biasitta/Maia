import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { abrirModal } from '../ui/modal.js';
import { formatarDataIso } from '../utils/datas.js';
import { validarEmail, validarObrigatorio, validarTelefone, validarSemanas } from '../utils/validadores.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { buscarPerfil, salvarPerfil, removerContato } from '../features/perfil/api.js';

const $ = (id) => document.getElementById(id);
const estado = { contatos: [] };

function preencherFormulario(perfil) {
  $('nome').value = perfil.Nome || '';
  $('email').value = perfil.Email || '';
  $('nascimento').value = formatarDataIso(perfil.DataNascimento);
  $('telefone').value = perfil.Telefone || '';
  $('fase').value = String(perfil.Fase || '').toLowerCase().startsWith('puer') ? 'puerpera' : 'gestante';
  $('semanas').value = perfil.SemanasGestacao ?? '';
  estado.contatos = perfil.contatos || [];
}

function criarContato(contato, indice) {
  const item = document.createElement('li');
  item.className = 'card linha-acoes';
  item.innerHTML = `<div><strong data-nome></strong><p class="texto-suave" data-detalhe></p></div>
    <button type="button" class="btn btn--secundario" data-edita>Remover</button>`;
  item.querySelector('[data-nome]').textContent = contato.nome;
  item.querySelector('[data-detalhe]').textContent = [contato.parentesco, contato.email].filter(Boolean).join(' - ');
  item.querySelector('button').setAttribute('aria-label', `Remover ${contato.nome}`);
  item.querySelector('button').addEventListener('click', () => confirmarRemocao(contato, indice));
  return item;
}

function renderizarContatos() {
  const lista = $('lista-contatos');
  lista.replaceChildren(...estado.contatos.map(criarContato));
  if (estado.contatos.length === 0) lista.innerHTML = '<li class="estado-vazio">Nenhum contato de apoio cadastrado.</li>';
  aplicarModoLeitura();
}

function confirmarRemocao(contato, indice) {
  const conteudo = document.createElement('div');
  conteudo.className = 'stack';
  conteudo.innerHTML = `<p></p><div class="linha-acoes">
    <button type="button" class="btn btn--secundario" data-nao>Manter</button>
    <button type="button" class="btn" data-sim>Remover</button></div>`;
  conteudo.querySelector('p').textContent = `Remover ${contato.nome} da sua rede de apoio? A pessoa perde o acesso.`;
  const modal = abrirModal({ titulo: 'Remover contato', conteudo });
  conteudo.querySelector('[data-nao]').addEventListener('click', modal.fechar);
  conteudo.querySelector('[data-sim]').addEventListener('click', async () => {
    if (contato.id_contato) {
      const resposta = await removerContato(contato.id_contato);
      if (!resposta.ok) return toast.erro(resposta.erro);
    }
    estado.contatos.splice(indice, 1);
    renderizarContatos();
    modal.fechar();
    toast.sucesso('Contato removido.');
  });
}

function abrirNovoContato() {
  const form = document.createElement('form');
  form.className = 'login-form stack';
  form.noValidate = true;
  form.innerHTML = `
    <div class="campo"><label for="c-nome">Nome</label><input class="input" id="c-nome" required></div>
    <div class="campo"><label for="c-email">E-mail (a chave de acesso será enviada para ele)</label><input class="input" id="c-email" type="email" required></div>
    <div class="campo"><label for="c-tel">Telefone</label><input class="input" id="c-tel" type="tel"></div>
    <div class="campo"><label for="c-parentesco">Parentesco</label><input class="input" id="c-parentesco"></div>
    <p class="msg-formulario" id="c-erro" role="alert"></p>
    <div class="linha-acoes"><button type="button" class="btn btn--secundario" data-cancelar>Cancelar</button>
    <button class="btn" type="submit">Adicionar</button></div>`;
  const modal = abrirModal({ titulo: 'Novo contato de apoio', conteudo: form });
  form.querySelector('[data-cancelar]').addEventListener('click', modal.fechar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = form.querySelector('#c-nome').value.trim();
    const email = form.querySelector('#c-email').value.trim();
    const erro = validarObrigatorio(nome) || validarEmail(email);
    form.querySelector('#c-erro').textContent = erro;
    if (erro) return;
    estado.contatos.push({
      nome, email, telefone: form.querySelector('#c-tel').value, parentesco: form.querySelector('#c-parentesco').value || 'Não informado'
    });
    renderizarContatos();
    modal.fechar();
    toast.sucesso('Contato adicionado. Clique em "Salvar alterações" para enviar a chave de acesso.');
  });
}

function validarFormulario() {
  const erro = validarObrigatorio($('nome').value) || validarTelefone($('telefone').value) || validarSemanas($('semanas').value);
  $('erro-perfil').innerHTML = erro ? `${icone('alert')}<span></span>` : '';
  if (erro) $('erro-perfil').querySelector('span').textContent = erro;
  return !erro;
}

async function aoSalvar(evento) {
  evento.preventDefault();
  if (!validarFormulario()) return;
  const botao = $('botao-salvar');
  botao.disabled = true;
  botao.setAttribute('aria-busy', 'true');
  const resposta = await salvarPerfil({
    Nome: $('nome').value.trim(),
    Telefone: $('telefone').value.trim(),
    Fase: $('fase').value,
    SemanasGestacao: $('semanas').value,
    contatos: estado.contatos
  });
  botao.disabled = false;
  botao.removeAttribute('aria-busy');
  if (!resposta.ok) return toast.erro(resposta.erro);
  toast.sucesso('Perfil atualizado.');
  carregar();
}

async function carregar() {
  const resposta = await buscarPerfil();
  if (!resposta.ok) return toast.erro(resposta.erro);
  preencherFormulario(resposta.dados);
  renderizarContatos();
}

$('form-perfil').addEventListener('submit', aoSalvar);
$('abrir-contato').addEventListener('click', abrirNovoContato);
carregar();
aplicarModoLeitura();
