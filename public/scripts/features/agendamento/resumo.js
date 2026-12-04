import { abrirModal } from '../../ui/modal.js';

const LINHAS_RESUMO = [
  ['Profissional', 'profissional'],
  ['Modalidade', 'modalidade'],
  ['Data', 'data'],
  ['Horário', 'horario'],
  ['Local', 'local'],
  ['Telefone', 'telefone'],
  ['Observações', 'observacoes']
];

/**
 * Mostra o resumo e espera a confirmação.
 * @param {Record<string, string>} resumo valores já formatados para exibição
 * @param {() => Promise<void>} aoConfirmar executa o agendamento; erros são tratados por quem chama
 */
export function abrirResumoAgendamento(resumo, aoConfirmar) {
  const conteudo = document.createElement('div');
  conteudo.className = 'stack';
  const lista = document.createElement('dl');
  lista.className = 'cartao-lista';
  LINHAS_RESUMO.forEach(([rotulo, chave]) => {
    const linha = document.createElement('div');
    linha.innerHTML = '<dt></dt><dd></dd>';
    linha.querySelector('dt').textContent = rotulo;
    linha.querySelector('dd').textContent = resumo[chave] || 'Não informado';
    lista.append(linha);
  });
  const acoes = document.createElement('div');
  acoes.className = 'linha-acoes';
  acoes.innerHTML = `<button type="button" class="btn btn--secundario" data-voltar>Voltar e editar</button>
    <button type="button" class="btn" data-confirmar>Confirmar agendamento</button>`;
  conteudo.append(lista, acoes);

  const modal = abrirModal({ titulo: 'Confirme sua consulta', conteudo });
  const botaoConfirmar = acoes.querySelector('[data-confirmar]');
  acoes.querySelector('[data-voltar]').addEventListener('click', modal.fechar);
  botaoConfirmar.addEventListener('click', async () => {
    botaoConfirmar.disabled = true;
    botaoConfirmar.setAttribute('aria-busy', 'true');
    await aoConfirmar();
    modal.fechar();
  });
}
