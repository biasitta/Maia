import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { HUMORES, iconeDoHumor } from '../constants/humores.js';
import { PERFIS } from '../constants/perfis.js';
import { requisitar } from '../services/http.js';
import { formatarDataIso, primeiroNome } from '../utils/datas.js';
import { aplicarModoLeitura, isSomenteLeitura } from '../services/modo-leitura.js';
import { gerarNovidades, acharProximaConsulta, NOVIDADES_CONTATO_APOIO } from '../features/painel/novidades.js';
import { criarCalendarioEventos } from '../features/painel/calendario-eventos.js';

const $ = (id) => document.getElementById(id);
const STATUS_ENCERRADOS = ['cancelado', 'cancelada', 'realizada'];
const LIMITE_PROXIMAS = 5;
const LIMITE_REGISTROS_RECENTES = 5;
const hojeIso = new Date().toLocaleDateString('sv-SE');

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
    const resposta = await requisitar('/diario', { metodo: 'POST', corpo: { emocao: nome, texto: '' } });
    if (!resposta.ok) return toast.erro(resposta.erro);
    document.querySelectorAll('.humor-botao').forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    toast.sucesso(`Registrado no diário: ${nome}.`);
  });
  return botao;
}

function criarLinhaConsulta(consulta) {
  const item = document.createElement('li');
  item.className = 'consulta-linha';
  item.innerHTML = '<span class="badge" data-data></span><div><strong data-prof></strong><p class="texto-suave" data-hora></p></div>';
  item.querySelector('[data-data]').textContent = consulta.data_formatada.slice(0, 5);
  item.querySelector('[data-prof]').textContent = consulta.profissional_nome;
  item.querySelector('[data-hora]').textContent = `${consulta.horario} - ${consulta.tipo_atendimento}`;
  return item;
}

function renderizarAgenda(consultas) {
  const ativas = consultas.filter((c) => !STATUS_ENCERRADOS.includes(String(c.status).toLowerCase()));
  const datas = new Map();
  ativas.forEach((c) => datas.set(c.data_agendamento, (datas.get(c.data_agendamento) || 0) + 1));
  $('calendario-painel').replaceChildren(criarCalendarioEventos({ datasComConsulta: datas, hojeIso }));
  const proximas = ativas.filter((c) => c.data_agendamento >= hojeIso).slice(0, LIMITE_PROXIMAS);
  $('proximas').replaceChildren(...proximas.map(criarLinhaConsulta));
  if (proximas.length === 0) $('proximas').innerHTML = '<li class="texto-suave">Nenhuma consulta agendada.</li>';
}

function renderizarSaudacao(perfil, isContato) {
  const nome = primeiroNome(perfil.Nome);
  $('saudacao').textContent = isContato ? `Acompanhando ${nome}` : `Olá, ${nome}!`;
  const fase = String(perfil.Fase || '').toLowerCase().startsWith('puer') ? 'Puérpera' : 'Gestante';
  const semanas = perfil.SemanasGestacao ? ` - ${perfil.SemanasGestacao} semanas` : '';
  $('fase').textContent = isContato ? `Você tem acesso somente para visualização.` : `${fase}${fase === 'Gestante' ? semanas : ''}`;
}

function renderizarRegistrosRecentes(registros) {
  const lista = $('registros-recentes');
  if (!lista) return;
  const recentes = registros.slice(0, LIMITE_REGISTROS_RECENTES);
  lista.replaceChildren(...recentes.map((r) => {
    const item = document.createElement('li');
    item.className = 'card historico__item';
    if (r.emocao) item.dataset.humor = r.emocao;
    item.innerHTML = `${icone(r.emocao ? iconeDoHumor(r.emocao) : 'pencil', 'humor-icone')}<div><p><strong data-e></strong> <span class="texto-suave" data-d></span></p><p class="post__texto" data-t></p></div>`;
    item.querySelector('[data-e]').textContent = r.emocao || 'Anotação';
    item.querySelector('[data-d]').textContent = formatarDataIso(r.data_registro);
    item.querySelector('[data-t]').textContent = r.texto || '';
    return item;
  }));
  if (recentes.length === 0) lista.innerHTML = '<li class="estado-vazio">Ainda não há registros no diário.</li>';
}

async function iniciar() {
  const isContato = document.body.dataset.perfil === PERFIS.contato_apoio.id;
  const [perfil, consultas, diario] = await Promise.all([
    requisitar('/cliente/me'),
    requisitar('/cliente/meus-agendamento/sessao'),
    isContato ? requisitar('/diario') : Promise.resolve({ ok: true, dados: [] })
  ]);
  if (!perfil.ok) return toast.erro(perfil.erro);
  const listaConsultas = consultas.ok && Array.isArray(consultas.dados) ? consultas.dados : [];

  renderizarSaudacao(perfil.dados, isContato);
  renderizarAgenda(listaConsultas);
  if (isContato) {
    renderizarRegistrosRecentes(Array.isArray(diario.dados) ? diario.dados : []);
    $('novidades').replaceChildren(...NOVIDADES_CONTATO_APOIO.map(criarNovidade));
  } else {
    $('opcoes-humor').replaceChildren(...HUMORES.map(criarBotaoHumor));
    $('novidades').replaceChildren(...gerarNovidades({ perfil: perfil.dados, consultas: listaConsultas, hojeIso }).map(criarNovidade));
  }
  aplicarModoLeitura();
  if (!acharProximaConsulta(listaConsultas, hojeIso) && isSomenteLeitura()) $('proximas').dataset.vazio = 'true';
}

iniciar();
