import { abrirModal } from '../../ui/modal.js';
import { toast } from '../../ui/toast.js';
import { icone } from '../../ui/icones.js';
import { validarObrigatorio } from '../../utils/validadores.js';
import { solicitarApoio } from './api.js';

/** Aceita lista, JSON em texto ou "18:00, 19:00" e devolve sempre uma lista. */
export function lerHorarios(valor) {
  if (Array.isArray(valor)) return valor;
  if (!valor) return [];
  try {
    const lido = JSON.parse(valor);
    if (Array.isArray(lido)) return lido;
  } catch {
    /* não era JSON: segue para o formato de texto simples */
  }
  return String(valor).split(/[,;]/).map((h) => h.trim()).filter(Boolean);
}

export function voluntariaParaLocal(voluntaria) {
  const isComCoordenadas = voluntaria.latitude != null && voluntaria.longitude != null;
  return {
    id: `vol-${voluntaria.id_rede_apoio}`,
    nome: voluntaria.nome,
    tipo: 'voluntaria',
    endereco: voluntaria.distancia || '',
    telefone: voluntaria.telefone || '',
    lat: isComCoordenadas ? Number(voluntaria.latitude) : undefined,
    lon: isComCoordenadas ? Number(voluntaria.longitude) : undefined,
    dados: voluntaria
  };
}

const hojeIso = () => new Date().toLocaleDateString('sv-SE');

function criarFormulario(voluntaria) {
  const horarios = lerHorarios(voluntaria.horarios_disponiveis);
  const form = document.createElement('form');
  form.className = 'stack';
  form.noValidate = true;
  form.innerHTML = `
    <p class="texto-suave" data-disp></p>
    <div class="campo"><label for="s-endereco">Endereço onde você precisa de apoio</label><input class="input" id="s-endereco" autocomplete="street-address"></div>
    <div class="formulario-grade">
      <div class="campo"><label for="s-data">Dia</label><input class="input" id="s-data" type="date" min="${hojeIso()}"></div>
      <div class="campo"><label for="s-hora">Horário</label><select class="input" id="s-hora"></select></div>
    </div>
    <div class="campo"><label for="s-motivo">Como podemos ajudar?</label><textarea class="input" id="s-motivo" maxlength="500"></textarea></div>
    <p class="msg-formulario" id="s-erro" role="alert"></p>
    <div class="linha-acoes"><button type="button" class="btn btn--secundario" data-cancelar>Cancelar</button>
    <button type="submit" class="btn">Solicitar apoio</button></div>`;
  form.querySelector('[data-disp]').textContent = voluntaria.disponibilidade || '';
  form.querySelector('#s-hora').innerHTML = horarios.length > 0
    ? horarios.map((h) => `<option value="${h}">${h}</option>`).join('')
    : '<option value="">Sem horários cadastrados</option>';
  return form;
}

function lerCampos(form) {
  return {
    endereco: form.querySelector('#s-endereco').value.trim(),
    data: form.querySelector('#s-data').value,
    hora: form.querySelector('#s-hora').value,
    motivo: form.querySelector('#s-motivo').value.trim()
  };
}

const validarCampos = ({ endereco, data, hora, motivo }) =>
  validarObrigatorio(endereco) || validarObrigatorio(data) || validarObrigatorio(hora) || validarObrigatorio(motivo);

/** Modal para pedir o apoio de uma voluntária (grava um chamado no servidor). */
export function abrirSolicitacao(voluntaria) {
  const form = criarFormulario(voluntaria);
  const modal = abrirModal({ titulo: `Pedir apoio a ${voluntaria.nome}`, conteudo: form });
  form.querySelector('[data-cancelar]').addEventListener('click', modal.fechar);
  form.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    const campos = lerCampos(form);
    const erro = validarCampos(campos);
    form.querySelector('#s-erro').innerHTML = erro ? `${icone('alert')}<span></span>` : '';
    if (erro) return (form.querySelector('#s-erro span').textContent = 'Preencha todos os campos para continuar.');
    const resposta = await solicitarApoio({
      id_rede_apoio: voluntaria.id_rede_apoio,
      endereco_usuario: campos.endereco,
      motivo: campos.motivo,
      data_chamado: campos.data,
      horario: campos.hora
    });
    if (!resposta.ok) return toast.erro(resposta.erro);
    toast.sucesso(`Pedido enviado para ${voluntaria.nome}.`);
    modal.fechar();
  });
}
