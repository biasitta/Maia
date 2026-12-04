import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { criarCalendarioMensal } from '../ui/calendario-mensal.js';
import { HUMORES, iconeDoHumor } from '../constants/humores.js';
import { PERFIS } from '../constants/perfis.js';
import { requisitar } from '../services/http.js';
import { formatarDataIso, formatarDataHora, primeiroNome } from '../utils/datas.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { gerarNovidades, NOVIDADES_CONTATO_APOIO } from '../features/painel/novidades.js';
import { sugerirProfissionais } from '../features/painel/sugestao-profissionais.js';
import { registrarHumor } from '../features/diario/index.js';
import { buscarProfissionais, criarCartaoProfissional } from '../features/profissionais/index.js';

const $ = (id) => document.getElementById(id);
const STATUS_ENCERRADOS = ['cancelado', 'cancelada', 'realizada'];
const LIMITE_REGISTROS_RECENTES = 5;
const hojeIso = new Date().toLocaleDateString('sv-SE');
const estado = { consultas: [], nome: '' };

const isAtiva = (consulta) => !STATUS_ENCERRADOS.includes(String(consulta.status).toLowerCase());
const consultasDoDia = (dia) => estado.consultas.filter((c) => isAtiva(c) && c.data_agendamento === dia);

function criarNovidade({ icone: nomeIcone, titulo, texto, href, rotulo }) {
  const item = document.createElement('li');
  item.className = 'card novidade';
  item.innerHTML = `${icone(nomeIcone, 'novidade__icone')}<div class="stack"><h3></h3><p class="texto-suave"></p></div>`;
  item.querySelector('h3').textContent = titulo;
  item.querySelector('p').textContent = texto;
  if (href) {
    const link = document.createElement('a');
    link.href = href;
    link.textContent = rotulo;
    item.querySelector('.stack').append(link);
  }
  return item;
}

function criarBotaoHumor({ nome }) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'humor humor-botao';
  botao.dataset.humor = nome;
  botao.dataset.edita = '';
  botao.setAttribute('aria-pressed', 'false');
  botao.innerHTML = `${icone(iconeDoHumor(nome), 'humor-icone')}<span>${nome}</span>`;
  botao.addEventListener('click', async () => {
    const resposta = await registrarHumor({ emocao: nome, texto: '', nome: estado.nome });
    if (!resposta.ok) return toast.erro(resposta.erro);
    document.querySelectorAll('.humor-botao').forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    $('confirmacao-humor').textContent = `Registrado em ${formatarDataHora(resposta.registradoEm)}: ${nome}.`;
  });
  return botao;
}

function criarLinhaConsulta(consulta) {
  const item = document.createElement('li');
  item.className = 'consulta-linha';
  item.innerHTML = '<span class="badge" data-hora></span><div><strong data-prof></strong><p class="texto-suave" data-tipo></p></div>';
  item.querySelector('[data-hora]').textContent = consulta.horario;
  item.querySelector('[data-prof]').textContent = consulta.profissional_nome;
  item.querySelector('[data-tipo]').textContent = `${consulta.tipo_atendimento} - ${consulta.status}`;
  return item;
}

function mostrarConsultasDoDia(dia) {
  const consultas = consultasDoDia(dia);
  const isHoje = dia === hojeIso;
  $('titulo-consultas-dia').textContent = `${isHoje ? 'Hoje' : 'Dia'}, ${formatarDataIso(dia)}`;
  $('consultas-do-dia').replaceChildren(...consultas.map(criarLinhaConsulta));
  if (consultas.length === 0) $('consultas-do-dia').innerHTML = '<li class="texto-suave">Nenhuma consulta neste dia.</li>';
}

function renderizarAgenda() {
  const marcadores = new Map();
  estado.consultas.filter(isAtiva).forEach((c) => marcadores.set(c.data_agendamento, {}));
  const calendario = criarCalendarioMensal({
    hojeIso,
    aoSelecionar: mostrarConsultasDoDia,
    descreverDia: (dia) => (consultasDoDia(dia).length > 0 ? `${consultasDoDia(dia).length} consulta(s)` : '')
  });
  calendario.atualizar({ marcadores, selecionada: hojeIso });
  $('calendario-painel').replaceChildren(calendario.elemento);
  mostrarConsultasDoDia(hojeIso);
}

function renderizarSaudacao(perfil, isContato) {
  const nome = primeiroNome(perfil.Nome);
  $('saudacao').textContent = isContato ? `Acompanhando ${nome}` : `Olá, ${nome}!`;
  const isPuerpera = String(perfil.Fase || '').toLowerCase().startsWith('puer');
  const semanas = perfil.SemanasGestacao ? ` - ${perfil.SemanasGestacao} semanas` : '';
  $('fase').textContent = isContato ? 'Você tem acesso somente para visualização.' : `${isPuerpera ? 'Puérpera' : `Gestante${semanas}`}`;
}

function renderizarRegistrosRecentes(registros) {
  const lista = $('registros-recentes');
  const recentes = registros.slice(0, LIMITE_REGISTROS_RECENTES);
  lista.replaceChildren(...recentes.map((r) => {
    const item = document.createElement('li');
    item.className = 'card historico__item';
    if (r.emocao) item.dataset.humor = r.emocao;
    item.innerHTML = `${icone(r.emocao ? iconeDoHumor(r.emocao) : 'pencil', 'humor-icone')}<div><p><strong data-e></strong> <span class="texto-suave" data-d></span></p><p class="post__texto" data-t></p></div>`;
    item.querySelector('[data-e]').textContent = r.emocao || 'Anotação';
    item.querySelector('[data-d]').textContent = `${formatarDataIso(r.data_iso)}${r.hora ? ` às ${r.hora}` : ''}`;
    item.querySelector('[data-t]').textContent = r.texto || '';
    return item;
  }));
  if (recentes.length === 0) lista.innerHTML = '<li class="estado-vazio">Ainda não há registros no diário.</li>';
}

async function renderizarProfissionais(fase) {
  const resposta = await buscarProfissionais();
  const lista = $('profissionais-painel');
  if (!resposta.ok) return (lista.innerHTML = '<li class="estado-vazio">Não foi possível carregar os profissionais agora.</li>');
  lista.replaceChildren(...sugerirProfissionais(resposta.dados, fase).map(criarCartaoProfissional));
  if (resposta.dados.length === 0) lista.innerHTML = '<li class="estado-vazio">Ainda não há profissionais cadastrados.</li>';
}

async function iniciar() {
  const isContato = document.body.dataset.perfil === PERFIS.contato_apoio.id;
  const [perfil, consultas, diario] = await Promise.all([
    requisitar('/cliente/me'),
    requisitar('/cliente/meus-agendamento/sessao'),
    isContato ? requisitar('/diario') : Promise.resolve({ ok: true, dados: [] })
  ]);
  if (!perfil.ok) return toast.erro(perfil.erro);
  estado.nome = perfil.dados.Nome || '';
  estado.consultas = consultas.ok && Array.isArray(consultas.dados) ? consultas.dados : [];

  renderizarSaudacao(perfil.dados, isContato);
  renderizarAgenda();
  if (isContato) {
    renderizarRegistrosRecentes(Array.isArray(diario.dados) ? diario.dados : []);
    $('novidades').replaceChildren(...NOVIDADES_CONTATO_APOIO.map(criarNovidade));
  } else {
    $('opcoes-humor').replaceChildren(...HUMORES.map(criarBotaoHumor));
    $('novidades').replaceChildren(...gerarNovidades({ perfil: perfil.dados, consultas: estado.consultas, hojeIso }).map(criarNovidade));
    renderizarProfissionais(perfil.dados.Fase);
  }
  aplicarModoLeitura();
}

iniciar();
