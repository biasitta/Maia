const STATUS_MUITAS_TENTATIVAS = 429;

/**
 * Cria um limitador de tentativas em memória.
 * `registrar` devolve false quando a chave já passou do máximo na janela.
 */
export function criarLimitadorTentativas({ janelaMs, maximo }) {
  const tentativas = new Map();

  function registrar(chave, agora = Date.now()) {
    const recentes = (tentativas.get(chave) || []).filter((t) => agora - t < janelaMs);
    if (recentes.length >= maximo) {
      tentativas.set(chave, recentes);
      return false;
    }
    tentativas.set(chave, [...recentes, agora]);
    return true;
  }

  return { registrar };
}

/** Middleware que limita por e-mail informado no corpo (ou por IP, se não houver). */
export function limitarPorEmail(limitador, mensagem) {
  return (req, res, next) => {
    const chave = String(req.body?.email || req.ip).toLowerCase();
    if (limitador.registrar(chave)) return next();
    return res.status(STATUS_MUITAS_TENTATIVAS).json({ ok: false, erro: mensagem });
  };
}
