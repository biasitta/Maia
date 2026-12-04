const PASTA_FOTOS = '/img/';
const FOTO_PADRAO = '/img/usuario.png';

export const urlFoto = (foto) => (foto ? `${PASTA_FOTOS}${encodeURIComponent(foto)}` : FOTO_PADRAO);

/** Texto "Sobre" montado com o que o cadastro do profissional realmente informa. */
export function montarSobre(profissional) {
  const partes = [];
  if (profissional.sub) partes.push(profissional.sub);
  if (profissional.abordagem) partes.push(`Abordagem: ${profissional.abordagem}.`);
  if (profissional.publico) partes.push(`Atende ${profissional.publico.toLowerCase()}.`);
  return partes.join(' ') || 'Este profissional ainda não preencheu a apresentação.';
}

export function modalidadesDe(atendimento = '') {
  const texto = atendimento.toLowerCase();
  const modalidades = [];
  if (texto.includes('online')) modalidades.push('Online');
  if (texto.includes('presencial')) modalidades.push('Presencial');
  return modalidades.length > 0 ? modalidades : ['Presencial'];
}

export function criarImagem(profissional, classe = 'avatar') {
  const imagem = document.createElement('img');
  imagem.className = classe;
  imagem.src = urlFoto(profissional.foto);
  imagem.alt = `Foto de ${profissional.profissional_nome}`;
  imagem.loading = 'lazy';
  imagem.addEventListener('error', () => (imagem.src = FOTO_PADRAO), { once: true });
  return imagem;
}
