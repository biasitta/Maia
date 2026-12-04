const MENSAGENS_ERRO_MIDIA = Object.freeze({
  NotAllowedError: 'Permita o acesso à câmera e ao microfone nas configurações do navegador e tente de novo.'
});
const ERRO_SEM_SUPORTE =
  'Este navegador não permite videochamadas. Use uma versão atualizada do Chrome, Edge, Firefox ou Safari.';
const AVISO_SO_AUDIO = 'Não foi possível usar a câmera (talvez esteja em uso por outro programa). Você entrou só com áudio.';
const AVISO_SEM_MIDIA =
  'Não foi possível usar câmera nem microfone. Você vê e ouve a outra pessoa, mas ela não vê nem ouve você.';

async function tentar(restricoes) {
  try {
    return { stream: await navigator.mediaDevices.getUserMedia(restricoes) };
  } catch (erro) {
    return { erro };
  }
}

const isPermissaoNegada = (erro) => erro?.name === 'NotAllowedError';

/**
 * Pede câmera e microfone e vai reduzindo: vídeo+áudio, só áudio, sem mídia.
 * Só desiste quando o navegador bloqueou a permissão.
 * @returns {Promise<{ ok: boolean, stream?: MediaStream, aviso?: string, erro?: string }>}
 */
export async function obterMidiaLocal() {
  if (!navigator.mediaDevices?.getUserMedia) return { ok: false, erro: ERRO_SEM_SUPORTE };

  const completa = await tentar({ audio: true, video: true });
  if (completa.stream) return { ok: true, stream: completa.stream };
  if (isPermissaoNegada(completa.erro)) return { ok: false, erro: MENSAGENS_ERRO_MIDIA.NotAllowedError };

  const soAudio = await tentar({ audio: true });
  if (soAudio.stream) return { ok: true, stream: soAudio.stream, aviso: AVISO_SO_AUDIO };
  if (isPermissaoNegada(soAudio.erro)) return { ok: false, erro: MENSAGENS_ERRO_MIDIA.NotAllowedError };

  return { ok: true, stream: new MediaStream(), aviso: AVISO_SEM_MIDIA };
}
