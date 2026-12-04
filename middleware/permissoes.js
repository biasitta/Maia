import { PERFIS, PERFIS_COM_ESCRITA, METODOS_LEITURA } from '../constants/perfis.js';

const MENSAGEM_SOMENTE_LEITURA =
  'Seu acesso é somente leitura. Esta ação não é permitida para o contato de apoio.';
const MENSAGEM_PERFIL_NEGADO = 'Você não tem permissão para acessar este recurso.';
const STATUS_PROIBIDO = 403;
const STATUS_SEM_SESSAO = 401;
const MENSAGEM_SEM_SESSAO = 'Sua sessão expirou. Entre novamente.';
const ROTAS_LIVRES_PARA_CONTATO = ['/logout', '/dados/chatbot'];

/**
 * Decide se um perfil pode executar determinado método HTTP.
 * Função pura, para ser testada sem Express.
 */
export function podeExecutar({ perfil, metodo, caminho = '' }) {
  if (perfil !== PERFIS.CONTATO_APOIO) return true;
  if (METODOS_LEITURA.includes(metodo)) return true;
  return ROTAS_LIVRES_PARA_CONTATO.some((rota) => caminho.endsWith(rota));
}

/**
 * Bloqueia qualquer escrita feita pelo contato de apoio. Deve ser aplicado
 * globalmente: o contato herda o e-mail da usuária na sessão, então sem este
 * guard ele alcançaria rotas de edição da usuária.
 */
export function bloquearEscritaContatoApoio(req, res, next) {
  const perfil = req.session?.tipoUsuario;
  if (podeExecutar({ perfil, metodo: req.method, caminho: req.path })) return next();
  return res.status(STATUS_PROIBIDO).json({ erro: MENSAGEM_SOMENTE_LEITURA });
}

/** Restringe uma rota a um ou mais perfis. */
export function exigirPerfil(...perfisPermitidos) {
  return (req, res, next) => {
    const perfil = req.session?.tipoUsuario;
    if (perfisPermitidos.includes(perfil)) return next();
    if (!perfil) return res.status(STATUS_SEM_SESSAO).json({ erro: MENSAGEM_SEM_SESSAO });
    return res.status(STATUS_PROIBIDO).json({ erro: MENSAGEM_PERFIL_NEGADO });
  };
}

export { PERFIS_COM_ESCRITA };
