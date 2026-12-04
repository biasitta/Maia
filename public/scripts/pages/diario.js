import { icone } from '../ui/icones.js';
import { HUMORES, iconeDoHumor } from '../constants/humores.js';
import { toast } from '../ui/toast.js';
import { formatarDataIso } from '../utils/datas.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { listarRegistros, salvarRegistro } from '../features/diario/api.js';

const $ = (id) => document.getElementById(id);
const MENSAGEM_VAZIA = 'Escolha como você está se sentindo ou escreva algumas palavras.';

function criarOpcaoHumor({ nome }) {
  const rotulo = document.createElement('label');
  rotulo.className = 'humor';
  rotulo.dataset.humor = nome;
  rotulo.innerHTML = `<input type="radio" name="emocao" value="${nome}" data-edita>${icone(iconeDoHumor(nome), 'humor-icone')}<span>${nome}</span>`;
  return rotulo;
}

function criarRegistro(registro) {
  const item = document.createElement('li');
  item.className = 'card historico__item';
  const nomeIcone = registro.emocao ? iconeDoHumor(registro.emocao) : 'pencil';
  if (registro.emocao) item.dataset.humor = registro.emocao;
  item.innerHTML = `${icone(nomeIcone, 'humor-icone')}<div><p><strong data-emocao></strong> <span class="texto-suave" data-data></span></p><p data-texto class="post__texto"></p></div>`;
  item.querySelector('[data-emocao]').textContent = registro.emocao || 'Anotação';
  item.querySelector('[data-data]').textContent = formatarDataIso(registro.data_registro);
  item.querySelector('[data-texto]').textContent = registro.texto || '';
  return item;
}

async function carregarHistorico() {
  const lista = $('historico');
  const resposta = await listarRegistros();
  if (!resposta.ok) {
    lista.innerHTML = '<li class="estado-vazio" role="alert"></li>';
    lista.firstChild.textContent = resposta.erro;
    return;
  }
  const registros = Array.isArray(resposta.dados) ? resposta.dados : [];
  lista.replaceChildren(...registros.map(criarRegistro));
  if (registros.length === 0) lista.innerHTML = '<li class="estado-vazio">Seus registros aparecerão aqui.</li>';
}

async function aoEnviar(evento) {
  evento.preventDefault();
  const emocao = document.querySelector('input[name="emocao"]:checked')?.value || null;
  const texto = $('texto').value.trim();
  if (!emocao && !texto) return toast.erro(MENSAGEM_VAZIA);

  const botao = $('botao-salvar');
  botao.disabled = true;
  botao.setAttribute('aria-busy', 'true');
  const resposta = await salvarRegistro({ emocao, texto });
  botao.disabled = false;
  botao.removeAttribute('aria-busy');
  if (!resposta.ok) return toast.erro(resposta.erro);

  toast.sucesso('Registro salvo no seu diário.');
  $('form-diario').reset();
  carregarHistorico();
}

$('opcoes-humor').append(...HUMORES.map(criarOpcaoHumor));
$('form-diario').addEventListener('submit', aoEnviar);
carregarHistorico();
aplicarModoLeitura();
