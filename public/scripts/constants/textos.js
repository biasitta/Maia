export const INSTAGRAM_URL = 'https://www.instagram.com/mmaiabrasil';
export const NOME_PLATAFORMA = 'Mmaia Brasil';
export const CHAVE_TEMA = 'maia.tema';
export const TEMAS = Object.freeze({ PADRAO: 'padrao', ALTO_CONTRASTE: 'alto-contraste' });
export const TOAST_DURACAO_MS = 6000;
export const SENHA_TAMANHO_MINIMO = 8;

export const MENSAGENS = Object.freeze({
  ERRO_GENERICO: 'Não foi possível concluir agora. Tente novamente em instantes.',
  ERRO_CONEXAO: 'Sem conexão com o servidor. Verifique sua internet.',
  LOGIN_CARREGANDO: 'Entrando...',
  LOGIN_SUCESSO: 'Acesso confirmado. Redirecionando...',
  CAMPOS_OBRIGATORIOS: 'Preencha todos os campos para continuar.',
  EMAIL_INVALIDO: 'Informe um e-mail válido, por exemplo nome@dominio.com.',
  TELEFONE_INVALIDO: 'Informe um telefone com DDD, por exemplo (19) 91234-5678.',
  SEMANAS_INVALIDAS: 'Informe um número de semanas entre 0 e 42.',
  DATA_INVALIDA: 'Informe uma data de nascimento válida.',
  CONSENTIMENTO_OBRIGATORIO: 'Para criar a conta, aceite a Política de Privacidade.',
  NOME_CURTO: 'Informe seu nome completo.',
  SENHA_CURTA: `A senha deve ter pelo menos ${SENHA_TAMANHO_MINIMO} caracteres.`
});

export const RODAPE_LINKS = Object.freeze([
  { rotulo: 'Política de privacidade', href: '/privacidade' },
  { rotulo: 'Termos de uso', href: '/termos' },
  { rotulo: 'Direitos maternos', href: '/direitos-maternos' },
  { rotulo: 'Guia de bem-estar', href: '/bem-estar' },
  { rotulo: 'Abandono paterno', href: '/abandono-paterno' }
]);
