import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { TIPOS_LOCAL, FILTRO_TODOS, CENTRO_PADRAO, TELEFONES_EMERGENCIA } from '../features/rede-apoio/tipos.js';
import { normalizarLocais, distanciaKm, formatarDistancia, linkRota, linkTelefone } from '../features/rede-apoio/locais.js';
import { buscarLocaisProximos, geocodificar, listarVoluntarias } from '../features/rede-apoio/api.js';
import { criarMapa } from '../features/rede-apoio/mapa.js';
import { voluntariaParaLocal, abrirSolicitacao } from '../features/rede-apoio/voluntarias.js';

const $ = (id) => document.getElementById(id);
const LOCAIS_POR_PAGINA = 20;
const estado = { centro: CENTRO_PADRAO, osm: [], voluntarias: [], filtro: FILTRO_TODOS, limite: LOCAIS_POR_PAGINA, destaque: '' };
let mapa = null;

const todosLocais = () => [...estado.voluntarias, ...estado.osm];

function comDistancia(locais) {
  return locais
    .map((l) => ({ ...l, distanciaKm: l.lat === undefined ? undefined : distanciaKm(estado.centro, l) }))
    .sort((a, b) => (a.distanciaKm ?? Infinity) - (b.distanciaKm ?? Infinity));
}

function locaisFiltrados() {
  const base = comDistancia(todosLocais());
  return estado.filtro === FILTRO_TODOS ? base : base.filter((l) => l.tipo === estado.filtro);
}

function criarCartaoLocal(local) {
  const item = document.createElement('li');
  item.className = 'card local';
  item.dataset.id = local.id;
  item.dataset.destaque = String(local.id === estado.destaque);
  item.innerHTML = `<h3 data-nome></h3><p class="badge" data-tipo></p><p data-endereco></p>
    <p data-telefone></p><p class="texto-suave" data-distancia></p><div class="linha-acoes" data-acoes></div>`;
  item.querySelector('[data-nome]').textContent = local.nome;
  item.querySelector('[data-tipo]').textContent = TIPOS_LOCAL[local.tipo].rotulo;
  item.querySelector('[data-endereco]').textContent = local.endereco || 'Endereço não informado';
  const telefone = item.querySelector('[data-telefone]');
  if (local.telefone) telefone.innerHTML = `${icone('message')} <a href="${linkTelefone(local.telefone)}"></a>`;
  if (local.telefone) telefone.querySelector('a').textContent = local.telefone;
  else telefone.textContent = 'Telefone não informado';
  if (local.distanciaKm !== undefined) item.querySelector('[data-distancia]').textContent = `A ${formatarDistancia(local.distanciaKm)} do ponto de busca`;
  const acoes = item.querySelector('[data-acoes]');
  if (local.lat !== undefined) acoes.append(criarLinkRota(local), criarBotaoMapa(local));
  if (local.tipo === 'voluntaria') acoes.append(criarBotaoSolicitar(local));
  return item;
}

function criarLinkRota(local) {
  const link = document.createElement('a');
  link.className = 'btn btn--secundario';
  link.href = linkRota(local);
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.innerHTML = `${icone('map-pin')}<span>Como chegar</span><span class="sr-only">(abre em nova aba)</span>`;
  return link;
}

function criarBotaoMapa(local) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn btn--secundario';
  botao.textContent = 'Ver no mapa';
  botao.hidden = !mapa;
  botao.addEventListener('click', () => selecionar(local.id, true));
  return botao;
}

function criarBotaoSolicitar(local) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn';
  botao.dataset.edita = '';
  botao.textContent = 'Pedir apoio';
  botao.addEventListener('click', () => abrirSolicitacao(local.dados));
  return botao;
}

function selecionar(id, isFocarMapa) {
  estado.destaque = id;
  if (isFocarMapa) {
    mapa?.focar(id);
    $('mapa').scrollIntoView({ block: 'center' });
  }
  renderizarLista();
}

function renderizarFiltros() {
  const opcoes = [{ id: FILTRO_TODOS, rotulo: 'Todos' }, ...Object.values(TIPOS_LOCAL)];
  $('filtros').replaceChildren(...opcoes.map((op) => {
    const item = document.createElement('li');
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'chip';
    botao.textContent = op.rotulo;
    botao.setAttribute('aria-pressed', String(op.id === estado.filtro));
    botao.addEventListener('click', () => {
      estado.filtro = op.id;
      estado.limite = LOCAIS_POR_PAGINA;
      renderizarFiltros();
      renderizarTudo();
    });
    item.append(botao);
    return item;
  }));
}

function renderizarLista() {
  const locais = locaisFiltrados();
  $('contagem').textContent = `${locais.length} local(is) encontrado(s)`;
  $('lista-locais').replaceChildren(...locais.slice(0, estado.limite).map(criarCartaoLocal));
  if (locais.length === 0) $('lista-locais').innerHTML = '<li class="estado-vazio">Nenhum local encontrado. Tente outro filtro ou outra região.</li>';
  $('mais-locais').hidden = locais.length <= estado.limite;
  aplicarModoLeitura();
}

function renderizarTudo() {
  mapa?.desenhar(locaisFiltrados(), (id) => selecionar(id, false));
  renderizarLista();
}

async function carregarLocais() {
  $('status-mapa').textContent = 'Buscando locais de apoio...';
  const resposta = await buscarLocaisProximos(estado.centro);
  if (!resposta.ok) {
    $('status-mapa').textContent = resposta.erro;
    estado.osm = [];
  } else {
    estado.osm = normalizarLocais(resposta.dados, estado.centro);
    $('status-mapa').textContent = '';
  }
  renderizarTudo();
}

function definirCentro(centro) {
  estado.centro = centro;
  mapa?.centralizar(centro);
  $('rotulo-centro').textContent = centro.rotulo || 'Local escolhido';
  return carregarLocais();
}

async function aoBuscar(evento) {
  evento.preventDefault();
  const texto = $('campo-busca').value.trim();
  if (!texto) return toast.erro('Digite um endereço, bairro ou cidade.');
  $('status-mapa').textContent = 'Procurando o endereço...';
  const achado = await geocodificar(texto);
  if (!achado.ok) {
    $('status-mapa').textContent = '';
    return toast.erro(achado.erro);
  }
  definirCentro({ lat: achado.lat, lon: achado.lon, rotulo: texto });
}

function usarMinhaLocalizacao() {
  if (!navigator.geolocation) return toast.erro('Este navegador não consegue obter sua localização.');
  $('status-mapa').textContent = 'Obtendo sua localização...';
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => definirCentro({ lat: coords.latitude, lon: coords.longitude, rotulo: 'Sua localização' }),
    () => {
      $('status-mapa').textContent = '';
      toast.erro('Não foi possível obter sua localização. Permita o acesso ou digite um endereço.');
    },
    { enableHighAccuracy: false, timeout: 10000 }
  );
}

function renderizarEmergencias() {
  $('emergencias').replaceChildren(...TELEFONES_EMERGENCIA.map((t) => {
    const item = document.createElement('li');
    item.className = 'card';
    item.className = 'card emergencia';
    item.innerHTML = `${icone(t.icone, 'emergencia__icone')}<div><a href="tel:${t.numero}"></a><p><strong></strong><br><span class="texto-suave"></span></p></div>`;
    item.querySelector('a').textContent = `Ligar ${t.numero}`;
    item.querySelector('strong').textContent = t.nome;
    item.querySelector('span').textContent = t.descricao;
    return item;
  }));
}

async function carregarVoluntarias() {
  const resposta = await listarVoluntarias();
  if (!resposta.ok) return toast.erro(resposta.erro);
  estado.voluntarias = resposta.dados.map(voluntariaParaLocal);
  renderizarTudo();
}

async function iniciar() {
  renderizarEmergencias();
  renderizarFiltros();
  mapa = criarMapa($('mapa'), estado.centro);
  if (!mapa) $('mapa').replaceWith(Object.assign(document.createElement('p'), { className: 'estado-vazio', textContent: 'O mapa não pôde ser carregado. Use a lista abaixo.' }));
  $('rotulo-centro').textContent = estado.centro.rotulo;
  $('form-busca').addEventListener('submit', aoBuscar);
  $('usar-localizacao').addEventListener('click', usarMinhaLocalizacao);
  $('mais-locais').addEventListener('click', () => { estado.limite += LOCAIS_POR_PAGINA; renderizarLista(); });
  await Promise.all([carregarVoluntarias(), carregarLocais()]);
}

iniciar();
