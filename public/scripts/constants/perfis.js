/** Configuração de cada perfil: textos, endpoint e destino. Edite aqui, não nas telas. */
export const PERFIS = Object.freeze({
  usuario: {
    id: 'usuario',
    icone: 'heart',
    nome: 'Usuária',
    descricao: 'Gestantes e puérperas: diário, consultas e rede de apoio.',
    titulo: 'Que bom ter você de volta',
    boasVindas: 'Acesse seu espaço de cuidado: diário emocional, consultas e pessoas que apoiam você.',
    rotulos: { identificador: 'E-mail', segredo: 'Senha' },
    endpoint: '/cliente/login',
    campoIdentificador: 'email',
    campoSegredo: 'senha',
    destinoPadrao: '/dashboard',
    permiteCadastro: true,
    permiteRecuperarSenha: true,
    permiteGoogle: true,
    segredoEhSenha: true
  },
  profissional: {
    id: 'profissional',
    icone: 'stethoscope',
    nome: 'Profissional',
    descricao: 'Agenda, teleconsultas e acompanhamento das pacientes.',
    titulo: 'Acesso profissional',
    boasVindas: 'Gerencie sua agenda, atenda por vídeo e acompanhe as pacientes vinculadas a você.',
    rotulos: { identificador: 'E-mail profissional', segredo: 'Senha' },
    endpoint: '/profissional/login',
    campoIdentificador: 'email',
    campoSegredo: 'senha',
    destinoPadrao: '/painel-profissional',
    permiteCadastro: false,
    permiteRecuperarSenha: true,
    segredoEhSenha: true
  },
  rede_apoio: {
    id: 'rede_apoio',
    icone: 'hand-heart',
    nome: 'Rede de Apoio',
    descricao: 'Voluntárias e serviços que acolhem mães da comunidade.',
    titulo: 'Portal da rede de apoio',
    boasVindas: 'Obrigada por apoiar mães. Acesse para acompanhar solicitações e atender quem precisa.',
    rotulos: { identificador: 'E-mail da organização', segredo: 'Senha' },
    endpoint: '/rede-apoio/login',
    campoIdentificador: 'email',
    campoSegredo: 'senha',
    destinoPadrao: '/painel-rede-apoio',
    permiteCadastro: false,
    permiteRecuperarSenha: true,
    segredoEhSenha: true
  },
  contato_apoio: {
    id: 'contato_apoio',
    icone: 'users',
    nome: 'Contato de Apoio',
    descricao: 'Familiar ou amigo indicado pela usuária, em modo de leitura.',
    titulo: 'Acompanhe com carinho',
    boasVindas: 'Use o e-mail e a chave de 10 dígitos que a usuária compartilhou com você. Você poderá apenas visualizar.',
    rotulos: { identificador: 'Seu e-mail', segredo: 'Chave de acesso' },
    endpoint: '/cliente/contato-apoio/login',
    campoIdentificador: 'email',
    campoSegredo: 'chaveAcesso',
    destinoPadrao: '/dashboard-contato-apoio',
    permiteCadastro: false,
    permiteRecuperarSenha: false,
    segredoEhSenha: false
  }
});

export const ROTA_LOGIN_POR_PERFIL = Object.freeze({
  usuario: '/login',
  profissional: '/login-profissional',
  rede_apoio: '/login-rede-apoio',
  contato_apoio: '/login-contato-apoio'
});
