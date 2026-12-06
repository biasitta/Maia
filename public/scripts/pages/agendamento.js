import { icone } from '../ui/icones.js';
import { toast } from '../ui/toast.js';
import { abrirModal } from '../ui/modal.js';
import { validarTelefone } from '../utils/validadores.js';
import { aplicarModoLeitura } from '../services/modo-leitura.js';
import { buscarProfissionais, modalidadesDe, criarImagem } from '../features/profissionais/index.js';
import {
  interpretarDisponibilidade, lerDuracaoMinutos, gerarHorarios, filtrarHorariosLivres, diaAtende
} from '../features/agendamento/disponibilidade.js';
import { criarCalendario } from '../features/agendamento/calendario.js';
import { abrirAvaliacao } from '../features/avaliacao/index.js';
import { abrirResumoAgendamento } from '../features/agendamento/resumo.js';
import {
  buscarPerfil, buscarHorariosOcupados, agendar, listarConsultas, cancelarConsulta
} from '../features/agendamento/api.js';

const $ = (id) => document.getElementById(id);
const STATUS_ENCERRADOS = ['cancelado', 'cancelada', 'realizada'];
const formatoDataCompleta = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'full' });
const estado = { profissionais: [], profissional: null, modalidade: '', dataIso: '', hora: '', perfil: null };
let calendario = null;

const dataLocal = (iso) => {
  const [ano, mes, dia] = iso.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
};

function mostrarErroFormulario(mensagem) {
  const caixa = $('erro-formulario');
  caixa.innerHTML = mensagem ? `${icone('alert')}<span></span>` : '';
  if (mensagem) caixa.querySelector('span').textContent = mensagem;
}

function criarOpcaoProfissional(profissional) {
  const rotulo = document.createElement('label');
  rotulo.className = 'opcao';
  rotulo.innerHTML = `<input type="radio" name="profissional" value="${profissional.id_profissional}" data-edita>
    <span data-foto></span><span><strong data-nome></strong><br><small data-esp class="texto-suave"></small></span>
    <span class="opcao__marca">${icone('check')}</span>`;
  rotulo.querySelector('[data-foto]').replaceWith(criarImagem(profissional));
  rotulo.querySelector('[data-nome]').textContent = profissional.profissional_nome;
  rotulo.querySelector('[data-esp]').textContent = profissional.especialidade;
  rotulo.querySelector('input').addEventListener('change', () => escolherProfissional(profissional));
  return rotulo;
}

function renderizarModalidades(modalidades) {
  const grupo = $('opcoes-modalidade');
  grupo.replaceChildren(grupo.querySelector('legend'));
  modalidades.forEach((nome, indice) => {
    const rotulo = document.createElement('label');
    rotulo.className = 'opcao';
    rotulo.innerHTML = `<input type="radio" name="modalidade" value="${nome}" data-edita ${indice === 0 ? 'checked' : ''}>
      <span>${icone(nome === 'Online' ? 'video' : 'map-pin')}</span><strong>${nome}</strong>
      <span class="opcao__marca">${icone('check')}</span>`;
    rotulo.querySelector('input').addEventListener('change', () => (estado.modalidade = nome));
    grupo.append(rotulo);
  });
  estado.modalidade = modalidades[0];
}

function escolherProfissional(profissional) {
  estado.profissional = profissional;
  estado.dataIso = '';
  estado.hora = '';
  renderizarModalidades(modalidadesDe(profissional.atendimento));
  const disponibilidade = interpretarDisponibilidade(profissional.disponibilidade);
  calendario.redefinir((dia) => diaAtende(disponibilidade, dia));
  $('horarios').replaceChildren();
  $('dica-horarios').textContent = 'Escolha um dia no calendário para ver os horários.';
  $('dica-disponibilidade').textContent = profissional.disponibilidade || '';
  aplicarModoLeitura();
}

function renderizarHorarios(livres) {
  const lista = $('horarios');
  $('dica-horarios').textContent = livres.length > 0 ? 'Escolha um horário:' : 'Não há horários livres neste dia. Tente outra data.';
  lista.replaceChildren(
    ...livres.map((hora) => {
      const item = document.createElement('li');
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'chip';
      botao.textContent = hora;
      botao.dataset.edita = '';
      botao.setAttribute('aria-pressed', String(hora === estado.hora));
      botao.addEventListener('click', () => {
        estado.hora = hora;
        renderizarHorarios(livres);
      });
      item.append(botao);
      return item;
    })
  );
  aplicarModoLeitura();
}

async function aoEscolherData(dataIso) {
  estado.dataIso = dataIso;
  estado.hora = '';
  $('dica-horarios').textContent = 'Buscando horários...';
  const { profissional } = estado;
  const resposta = await buscarHorariosOcupados({ idProfissional: profissional.id_profissional, dataIso });
  if (!resposta.ok) return toast.erro(resposta.erro);
  const disponibilidade = interpretarDisponibilidade(profissional.disponibilidade);
  const horarios = gerarHorarios({ ...disponibilidade, duracaoMin: lerDuracaoMinutos(profissional.tempo) });
  renderizarHorarios(filtrarHorariosLivres({ horarios, ocupados: resposta.dados.ocupados, dataIso }));
}

function montarResumo(telefone, observacoes) {
  const { profissional, modalidade, dataIso, hora } = estado;
  const isOnline = modalidade === 'Online';
  return {
    profissional: `${profissional.profissional_nome} (${profissional.especialidade})`,
    modalidade,
    data: formatoDataCompleta.format(dataLocal(dataIso)),
    horario: hora,
    local: isOnline ? 'Videochamada pela plataforma' : profissional.profissional_endereco,
    telefone,
    observacoes
  };
}

async function confirmarAgendamento(telefone, observacoes) {
  const { profissional, modalidade, dataIso, hora, perfil } = estado;
  const resposta = await agendar({
    id_profissional: profissional.id_profissional,
    data_agendamento: dataIso,
    horario: hora,
    tipo_atendimento: modalidade,
    telefone: telefone.replace(/\D/g, ''),
    observacoes: observacoes || undefined,
    nome_paciente: perfil?.Nome
  });
  if (!resposta.ok) {
    toast.erro(resposta.erro);
    if (resposta.status === 409) aoEscolherData(dataIso);
    return;
  }
  toast.sucesso('Consulta agendada. Enviamos a confirmação para o seu e-mail.');
  estado.hora = '';
  $('horarios').replaceChildren();
  carregarConsultas();
}

function validarSelecao(telefone) {
  if (!estado.profissional) return 'Escolha um profissional.';
  if (!estado.dataIso) return 'Escolha um dia no calendário.';
  if (!estado.hora) return 'Escolha um horário.';
  return validarTelefone(telefone);
}

function aoEnviar(evento) {
  evento.preventDefault();
  const telefone = $('telefone').value.trim();
  const observacoes = $('observacoes').value.trim();
  const erro = validarSelecao(telefone);
  mostrarErroFormulario(erro);
  if (erro) return;
  abrirResumoAgendamento(montarResumo(telefone, observacoes), () => confirmarAgendamento(telefone, observacoes));
}

function criarCartaoConsulta(consulta) {
  const status = String(consulta.status);
  const isEncerrada = STATUS_ENCERRADOS.includes(status.toLowerCase());
  const isOnline = String(consulta.tipo_atendimento).toLowerCase() === 'online';
  const item = document.createElement('li');
  item.className = 'card stack';
  item.innerHTML = `
    <h3 data-nome></h3>
    <p>${icone('calendar')} <span data-quando></span></p>
    <p class="linha-acoes"><span class="badge" data-tipo></span><span class="badge" data-status></span></p>
    <div class="linha-acoes"></div>`;
  item.querySelector('[data-nome]').textContent = consulta.profissional_nome || 'Consulta';
  item.querySelector('[data-quando]').textContent = `${consulta.data_formatada} às ${consulta.horario}`;
  item.querySelector('[data-tipo]').textContent = consulta.tipo_atendimento;
  item.querySelector('[data-status]').textContent = `Status: ${status}`;
  const acoes = item.querySelector('.linha-acoes:last-child');
  if (isOnline && !isEncerrada) acoes.innerHTML += `<a class="btn" href="/telemedicina.html">${icone('video')}<span>Entrar na sala</span></a>`;
  if (consulta.nota_avaliada) acoes.append(criarSeloAvaliacao(consulta.nota_avaliada));
  else if (consulta.pode_avaliar) acoes.append(criarBotaoAvaliar(consulta));
  if (!isEncerrada && !consulta.pode_avaliar) {
    const cancelar = document.createElement('button');
    cancelar.type = 'button';
    cancelar.className = 'btn btn--secundario';
    cancelar.dataset.edita = '';
    cancelar.textContent = 'Cancelar consulta';
    cancelar.addEventListener('click', () => confirmarCancelamento(consulta));
    acoes.append(cancelar);
  }
  return item;
}

function criarSeloAvaliacao(nota) {
  const selo = document.createElement('span');
  selo.className = 'badge';
  selo.innerHTML = `${icone('star', 'avaliacao-estrela')}<span></span>`;
  selo.querySelector('span').textContent = `Você avaliou: ${nota} de 5`;
  return selo;
}

function criarBotaoAvaliar(consulta) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'btn';
  botao.dataset.edita = '';
  botao.innerHTML = `${icone('star')}<span>Avaliar consulta</span>`;
  botao.addEventListener('click', async () => {
    if (await abrirAvaliacao(consulta)) carregarConsultas();
  });
  return botao;
}

function confirmarCancelamento(consulta) {
  const conteudo = document.createElement('div');
  conteudo.className = 'stack';
  conteudo.innerHTML = `<p></p><div class="linha-acoes">
    <button type="button" class="btn btn--secundario" data-nao>Manter consulta</button>
    <button type="button" class="btn" data-sim>Cancelar consulta</button></div>`;
  conteudo.querySelector('p').textContent = `Cancelar a consulta com ${consulta.profissional_nome} em ${consulta.data_formatada} às ${consulta.horario}?`;
  const modal = abrirModal({ titulo: 'Cancelar consulta', conteudo });
  conteudo.querySelector('[data-nao]').addEventListener('click', modal.fechar);
  conteudo.querySelector('[data-sim]').addEventListener('click', async () => {
    const resposta = await cancelarConsulta(consulta.id_agendamento);
    modal.fechar();
    if (!resposta.ok) return toast.erro(resposta.erro);
    toast.sucesso('Consulta cancelada.');
    carregarConsultas();
  });
}

async function carregarConsultas() {
  const lista = $('minhas-consultas');
  const resposta = await listarConsultas();
  if (!resposta.ok) {
    lista.innerHTML = '<li class="estado-vazio" role="alert"></li>';
    lista.firstChild.textContent = resposta.erro;
    return;
  }
  const consultas = Array.isArray(resposta.dados) ? resposta.dados : [];
  lista.replaceChildren(...consultas.map(criarCartaoConsulta));
  if (consultas.length === 0) lista.innerHTML = '<li class="estado-vazio">Você ainda não tem consultas agendadas.</li>';
  aplicarModoLeitura();
}

function preselecionarPelaUrl() {
  const id = Number(new URLSearchParams(location.search).get('profissional'));
  const profissional = estado.profissionais.find((p) => p.id_profissional === id);
  if (!profissional) return;
  document.querySelector(`input[name="profissional"][value="${id}"]`).checked = true;
  escolherProfissional(profissional);
}

async function iniciar() {
  calendario = criarCalendario({ aoEscolher: aoEscolherData, isDiaDisponivel: () => false });
  $('calendario').append(calendario.elemento);
  const [profissionais, perfil] = await Promise.all([buscarProfissionais(), buscarPerfil()]);
  if (perfil.ok) {
    estado.perfil = perfil.dados;
    $('telefone').value = perfil.dados.Telefone || '';
  }
  if (!profissionais.ok) return toast.erro(profissionais.erro);
  estado.profissionais = profissionais.dados;
  const grupo = $('opcoes-profissionais');
  grupo.append(...estado.profissionais.map(criarOpcaoProfissional));
  preselecionarPelaUrl();
  carregarConsultas();
  aplicarModoLeitura();
}

$('form-agendamento').addEventListener('submit', aoEnviar);
iniciar();
