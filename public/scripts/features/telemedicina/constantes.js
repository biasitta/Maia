export const PAPEIS = Object.freeze({ USUARIO: 'usuario', PROFISSIONAL: 'profissional' });

export const ESTADOS_CHAMADA = Object.freeze({
  PREPARANDO: 'preparando',
  AGUARDANDO: 'aguardando',
  CONECTANDO: 'conectando',
  CONECTADO: 'conectado',
  RECONECTANDO: 'reconectando',
  ENCERRADA: 'encerrada',
  ERRO: 'erro'
});

export const QUALIDADE = Object.freeze({ BOA: 'boa', REGULAR: 'regular', RUIM: 'ruim' });

export const TEXTO_ESTADO = Object.freeze({
  preparando: 'Preparando câmera e microfone...',
  aguardando: 'Aguardando a outra pessoa entrar na sala...',
  conectando: 'Conectando...',
  conectado: 'Conectado',
  reconectando: 'Conexão instável. Reconectando...',
  encerrada: 'Chamada encerrada',
  erro: 'Não foi possível manter a chamada'
});

export const TEXTO_QUALIDADE = Object.freeze({ boa: 'Conexão boa', regular: 'Conexão regular', ruim: 'Conexão ruim' });

export const STATUS_SEM_SALA = Object.freeze(['cancelado', 'cancelada', 'realizada']);
