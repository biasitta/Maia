export const TIPOS_LOCAL = Object.freeze({
  hospital: { id: 'hospital', rotulo: 'Hospitais e maternidades', sigla: 'H' },
  saude: { id: 'saude', rotulo: 'Unidades de saúde', sigla: 'S' },
  mental: { id: 'mental', rotulo: 'Saúde mental', sigla: 'M' },
  social: { id: 'social', rotulo: 'Assistência social', sigla: 'A' },
  voluntaria: { id: 'voluntaria', rotulo: 'Voluntárias Mmaia', sigla: 'V' }
});

export const FILTRO_TODOS = 'todos';
export const CENTRO_PADRAO = Object.freeze({ lat: -22.9056, lon: -47.0608, rotulo: 'Campinas, SP' });
export const RAIO_BUSCA_METROS = 6000;
export const RAIO_HOSPITAIS_METROS = 15000;
export const LIMITE_POR_CATEGORIA = 30;

export const TELEFONES_EMERGENCIA = Object.freeze([
  { numero: '192', nome: 'SAMU', descricao: 'Emergência médica', icone: 'ambulance' },
  { numero: '180', nome: 'Ligue 180', descricao: 'Violência contra a mulher', icone: 'hand-heart' },
  { numero: '188', nome: 'CVV', descricao: 'Apoio emocional, 24 horas', icone: 'heart' },
  { numero: '100', nome: 'Disque 100', descricao: 'Direitos humanos', icone: 'users' },
  { numero: '190', nome: 'Polícia', descricao: 'Risco imediato', icone: 'shield' }
]);
