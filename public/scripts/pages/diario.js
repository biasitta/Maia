import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { abrirModal } from '../ui/modal.js';
import { criarCalendarioMensal } from '../ui/calendario-mensal.js';
import { HUMORES, iconeDoHumor } from '../constants/humores.js';
import { formatarDataIso, formatarDataHora } from '../utils/datas.js';
import { requisitar } from '../services/http.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { registrarHumor, listarRegistros } from '../features/diario/index.js';
import { atualizarRegistro } from '../features/diario/api.js';

const $ = (id) => document.getElementById(id);
const hojeIso = new Date().toLocaleDateString('sv-SE');
const MENSAGEM_VAZIA = 'Escolha como você está se sentindo ou escreva algumas palavras.';
const estado = { registros: [], dia: hojeIso, nome: '', calendario: null };

function criarOpcaoHumor({ nome }, prefixo, selecionado = '') {
  const rotulo = document.createElement('label');
  rotulo.className = 'humor';
  rotulo.dataset.humor = nome;
  rotulo.innerHTML = `<input type="radio" name="${prefixo}" value="${nome}" data-edita ${nome === selecionado ? 'checked' : ''}>${icone(iconeDoHumor(nome), 'humor-icone')}<span>${nome}</span>`;
  return rotulo;
}

function montarMarcadores() {
  const marcadores = new Map();
  estado.registros.forEach((r) => {
    if (!marcadores.has(r.data_iso)) marcadores.set(r.data_iso, { humor: r.emocao || '' });
  });
  return marcadores;
}

const registrosDoDia = (dia) => estado.registros.filter((r) => r.data_iso === dia);

function descreverDia(dia) {
  const quantidade = registrosDoDia(dia).length;
  return quantidade > 0 ? `${quantidade} registro(s)` : '';
}

function criarRegistro(registro, isEditavel) {
  const item = document.createElement('li');
  item.className = 'card historico__item';
  if (registro.emocao) item.dataset.humor = registro.emocao;
  item.innerHTML = `${icone(registro.emocao ? iconeDoHumor(registro.emocao) : 'pencil', 'humor-icone')}
    <div class="stack"><p><strong data-emocao></strong> <span class="texto-suave" data-hora></span></p><p class="post__texto" data-texto></p></div>`;
  item.querySelector('[data-emocao]').textContent = registro.emocao || 'Anotação';
  item.querySelector('[data-hora]').textContent = registro.hora ? `às ${registro.hora}` : '';
  item.querySelector('[data-texto]').textContent = registro.texto || '';
  if (isEditavel) item.querySelector('.stack').append(criarBotaoEditar(registro));
  return item;
}

function criarBotaoEditar(registro) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn btn--secundario';
  botao.dataset.edita = '';
  botao.textContent = 'Editar registro';
  botao.addEventListener('click', () => abrirEdicao(registro));
  return botao;
}

function abrirEdicao(registro) {
  const form = document.createElement('form');
  form.className = 'stack';
  form.innerHTML = `<fieldset class="humores" data-humores><legend class="secao-legenda">Como você estava?</legend></fieldset>
    <div class="campo"><label for="e-texto">Texto</label><textarea class="input" id="e-texto" maxlength="1000"></textarea></div>
    <p class="msg-formulario" id="e-erro" role="alert"></p>
    <div class="linha-acoes"><button type="button" class="btn btn--secundario" data-cancelar>Cancelar</button><button type="submit" class="btn">Salvar</button></div>`;
  form.querySelector('[data-humores]').append(...HUMORES.map((h) => criarOpcaoHumor(h, 'e-emocao', registro.emocao)));
  form.querySelector('#e-texto').value = registro.texto || '';
  const modal = abrirModal({ titulo: 'Editar registro de hoje', conteudo: form, classe: 'modal--larga' });
  form.querySelector('[data-cancelar]').addEventListener('click', modal.fechar);
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const emocao = form.querySelector('input[name="e-emocao"]:checked')?.value || null;
    const texto = form.querySelector('#e-texto').value.trim();
    if (!emocao && !texto) return (form.querySelector('#e-erro').textContent = MENSAGEM_VAZIA);
    const resposta = await atualizarRegistro({ id: registro.id_diario, emocao, texto });
    if (!resposta.ok) return (form.querySelector('#e-erro').textContent = resposta.erro);
    toast.sucesso('Registro atualizado.');
    modal.fechar();
    carregar();
  });
}

function renderizarDia() {
  const isHoje = estado.dia === hojeIso;
  const isFuturo = estado.dia > hojeIso;
  $('titulo-dia').textContent = `${formatarDataIso(estado.dia)}${isHoje ? ' (hoje)' : ''}`;
  $('form-diario').hidden = !isHoje;
  const aviso = $('aviso-dia');
  aviso.hidden = isHoje;
  aviso.textContent = isFuturo
    ? 'Este dia ainda não chegou. Você só pode escrever no dia de hoje.'
    : 'Dia anterior: você pode ler o que registrou, mas não pode alterar.';
  const registros = registrosDoDia(estado.dia);
  $('registros-dia').replaceChildren(...registros.map((r) => criarRegistro(r, isHoje)));
  if (registros.length === 0) $('registros-dia').innerHTML = '<li class="estado-vazio">Nenhum registro neste dia.</li>';
  aplicarModoLeitura();
}

async function carregar() {
  const resposta = await listarRegistros();
  if (!resposta.ok) return toast.erro(resposta.erro);
  estado.registros = Array.isArray(resposta.dados) ? resposta.dados : [];
  estado.calendario.atualizar({ marcadores: montarMarcadores(), selecionada: estado.dia });
  renderizarDia();
}

async function aoEnviar(evento) {
  evento.preventDefault();
  const emocao = document.querySelector('input[name="emocao"]:checked')?.value || null;
  const texto = $('texto').value.trim();
  if (!emocao && !texto) return toast.erro(MENSAGEM_VAZIA);

  const botao = $('botao-salvar');
  botao.disabled = true;
  botao.setAttribute('aria-busy', 'true');
  const resposta = await registrarHumor({ emocao, texto, nome: estado.nome });
  botao.disabled = false;
  botao.removeAttribute('aria-busy');
  if (!resposta.ok) return toast.erro(resposta.erro);

  toast.sucesso(`Registro salvo em ${formatarDataHora(resposta.registradoEm)}.`);
  $('form-diario').reset();
  carregar();
}

async function iniciar() {
  estado.calendario = criarCalendarioMensal({
    hojeIso,
    descreverDia,
    aoSelecionar: (dia) => {
      estado.dia = dia;
      renderizarDia();
    }
  });
  $('calendario-diario').append(estado.calendario.elemento);
  $('opcoes-humor').append(...HUMORES.map((h) => criarOpcaoHumor(h, 'emocao')));
  $('form-diario').addEventListener('submit', aoEnviar);
  const perfil = await requisitar('/cliente/me');
  if (perfil.ok) estado.nome = perfil.dados.Nome || '';
  carregar();
  aplicarModoLeitura();
}

iniciar();
