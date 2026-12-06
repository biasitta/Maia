import { abrirModal } from '../../ui/modal.js';
import { icone } from '../../ui/icones.js';
import { toast } from '../../ui/toast.js';
import { NOTAS, NOTA_MAXIMA, TAMANHO_MAXIMO_COMENTARIO } from './constantes.js';
import { enviarAvaliacao } from './api.js';

function criarEstrelas() {
  const grupo = document.createElement('fieldset');
  grupo.className = 'estrelas-grupo';
  grupo.innerHTML = '<legend class="secao-legenda">Sua nota para a consulta</legend><div class="estrelas"></div><p class="estrelas__texto" aria-live="polite">Escolha de 1 a 5 estrelas.</p>';
  const linha = grupo.querySelector('.estrelas');
  NOTAS.forEach(({ valor, rotulo }) => {
    const estrela = document.createElement('label');
    estrela.className = 'estrela';
    estrela.innerHTML = `<input type="radio" name="nota" value="${valor}">${icone('star')}<span class="sr-only">${valor} de ${NOTA_MAXIMA}: ${rotulo}</span>`;
    linha.append(estrela);
  });
  grupo.addEventListener('change', (evento) => {
    const escolhida = Number(evento.target.value);
    linha.querySelectorAll('.estrela').forEach((el, indice) => (el.dataset.ativa = String(indice < escolhida)));
    grupo.querySelector('.estrelas__texto').textContent = `${escolhida} de ${NOTA_MAXIMA}: ${NOTAS[escolhida - 1].rotulo}`;
  });
  return grupo;
}

/**
 * Abre o modal de avaliação de uma consulta já realizada.
 * @param {{ id_agendamento: number, profissional_nome: string }} consulta
 * @returns {Promise<boolean>} true quando a avaliação foi enviada.
 */
export function abrirAvaliacao(consulta) {
  const form = document.createElement('form');
  form.className = 'stack';
  form.noValidate = true;
  form.append(criarEstrelas());
  form.insertAdjacentHTML('beforeend', `
    <div class="campo"><label for="av-comentario">Quer contar como foi? (opcional)</label>
      <textarea class="input" id="av-comentario" maxlength="${TAMANHO_MAXIMO_COMENTARIO}"></textarea>
      <p class="campo__ajuda">Seu comentário aparece no perfil do profissional, sem o seu nome.</p></div>
    <p class="msg-formulario" id="av-erro" role="alert"></p>
    <div class="linha-acoes"><button type="button" class="btn btn--secundario" data-cancelar>Agora não</button>
    <button type="submit" class="btn">Enviar avaliação</button></div>`);

  return new Promise((resolver) => {
    let isEnviada = false;
    const modal = abrirModal({ titulo: `Avaliar consulta com ${consulta.profissional_nome}`, conteudo: form, aoFechar: () => resolver(isEnviada) });
    form.querySelector('[data-cancelar]').addEventListener('click', modal.fechar);
    form.addEventListener('submit', async (evento) => {
      evento.preventDefault();
      const nota = Number(form.querySelector('input[name="nota"]:checked')?.value);
      if (!nota) return (form.querySelector('#av-erro').textContent = 'Escolha uma nota de 1 a 5 estrelas.');
      const resposta = await enviarAvaliacao({
        idAgendamento: consulta.id_agendamento,
        nota,
        comentario: form.querySelector('#av-comentario').value.trim()
      });
      if (!resposta.ok) return (form.querySelector('#av-erro').textContent = resposta.erro);
      isEnviada = true;
      toast.sucesso('Obrigada pela sua avaliação!');
      modal.fechar();
    });
  });
}
