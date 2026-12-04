/** Itens da barra de navegação por perfil. `acao` troca link por botão. */
const ITEM_SAIR = { rotulo: 'Sair', icone: 'log-out', acao: 'sair' };
const ITEM_ASSISTENTE = { rotulo: 'Assistente', icone: 'bot', acao: 'assistente' };

export const NAVEGACAO = Object.freeze({
  usuario: [
    { rotulo: 'Painel', icone: 'home', href: '/dashboard', pagina: 'dashboard' },
    { rotulo: 'Agendamentos', icone: 'calendar', href: '/agendamento.html', pagina: 'agendamento' },
    { rotulo: 'Diário', icone: 'book', href: '/diario.html', pagina: 'diario' },
    { rotulo: 'Mural', icone: 'message', href: '/mural.html', pagina: 'mural' },
    { rotulo: 'Profissionais', icone: 'stethoscope', href: '/profissionais.html', pagina: 'profissionais' },
    { rotulo: 'Rede de Apoio', icone: 'map-pin', href: '/redeapoio.html', pagina: 'redeapoio' },
    { rotulo: 'Telemedicina', icone: 'video', href: '/telemedicina.html', pagina: 'telemedicina' },
    ITEM_ASSISTENTE,
    { rotulo: 'Meu Perfil', icone: 'user', href: '/perfil.html', pagina: 'perfil' },
    ITEM_SAIR
  ],
  profissional: [
    { rotulo: 'Painel profissional', icone: 'stethoscope', href: '/painel-profissional', pagina: 'painel-profissional' },
    ITEM_SAIR
  ],
  rede_apoio: [
    { rotulo: 'Painel da rede de apoio', icone: 'hand-heart', href: '/painel-rede-apoio', pagina: 'painel-rede-apoio' },
    ITEM_SAIR
  ],
  contato_apoio: [
    { rotulo: 'Painel', icone: 'home', href: '/dashboard-contato-apoio', pagina: 'dashboard-contato-apoio' },
    { rotulo: 'Diário', icone: 'book', href: '/diario.html', pagina: 'diario' },
    { rotulo: 'Mural', icone: 'message', href: '/mural.html', pagina: 'mural' },
    { rotulo: 'Meu Perfil', icone: 'user', href: '/perfil.html', pagina: 'perfil' },
    ITEM_ASSISTENTE,
    ITEM_SAIR
  ]
});

export const ENDPOINT_LOGOUT = '/cliente/logout';
