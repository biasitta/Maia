import { abrirModal } from '../../ui/modal.js';
import { icone } from '../../ui/icones.js';
import { criarImagem, montarSobre } from './apresentacao.js';
import { buscarResumoDoProfissional, criarResumoAvaliacoes } from '../avaliacao/index.js';

const ROTA_AGENDAMENTO = '/agendamento.html';

const LINHAS = [
  ['Registro profissional', 'registro'],
  ['Formação e área', 'especialidade'],
  ['Abordagem', 'abordagem'],
  ['Experiência', 'experiencia'],
  ['Idiomas', 'idiomas'],
  ['Atendimento', 'atendimento'],
  ['Duração da consulta', 'tempo'],
  ['Local', 'profissional_endereco'],
  ['Horários disponíveis', 'disponibilidade']
];

function criarLinhas(profissional) {
  const lista = document.createElement('dl');
  lista.className = 'cartao-lista';
  LINHAS.filter(([, campo]) => profissional[campo]).forEach(([rotulo, campo]) => {
    const linha = document.createElement('div');
    linha.innerHTML = '<dt></dt><dd></dd>';
    linha.querySelector('dt').textContent = rotulo;
    linha.querySelector('dd').textContent = profissional[campo];
    lista.append(linha);
  });
  return lista;
}

async function carregarAvaliacoes(idProfissional, destino) {
  const resposta = await buscarResumoDoProfissional(idProfissional);
  if (resposta.ok) destino.append(criarResumoAvaliacoes(resposta.dados));
}

/**
 * Modal com a descrição completa do profissional e o atalho para agendar.
 * @param {object} profissional registro público retornado por /dados/profissionais
 */
export function abrirDetalhesProfissional(profissional) {
  const conteudo = document.createElement('div');
  conteudo.className = 'stack';

  const topo = document.createElement('div');
  topo.className = 'cartao-titulo';
  const nomes = document.createElement('p');
  nomes.innerHTML = '<strong></strong><br><span class="texto-suave"></span>';
  nomes.querySelector('strong').textContent = profissional.profissional_nome;
  nomes.querySelector('span').textContent = `${profissional.especialidade} - nota ${profissional.avaliacao} de 5`;
  topo.append(criarImagem(profissional, 'avatar avatar--grande'), nomes);

  const sobre = document.createElement('p');
  sobre.textContent = montarSobre(profissional);

  const acoes = document.createElement('div');
  acoes.className = 'linha-acoes';
  acoes.innerHTML = `
    <a class="btn" href="${ROTA_AGENDAMENTO}?profissional=${profissional.id_profissional}">${icone('calendar')}<span>Agendar consulta</span></a>
    <button type="button" class="btn btn--secundario" data-fechar>Fechar</button>`;

  const espacoAvaliacoes = document.createElement('div');
  conteudo.append(topo, sobre, criarLinhas(profissional), espacoAvaliacoes, acoes);
  carregarAvaliacoes(profissional.id_profissional, espacoAvaliacoes);
  const modal = abrirModal({ titulo: profissional.profissional_nome, conteudo, classe: 'modal--larga' });
  acoes.querySelector('[data-fechar]').addEventListener('click', modal.fechar);
}
