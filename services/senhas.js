import bcrypt from 'bcryptjs';

const PREFIXO_HASH_BCRYPT = '$2';
const CUSTO_HASH = 10;

export const gerarHashSenha = (senha) => bcrypt.hash(senha, CUSTO_HASH);

/**
 * Confere a senha de um profissional. Contas antigas guardavam texto puro;
 * `precisaMigrar` avisa para regravar como hash após um login válido.
 * @returns {Promise<{ isValida: boolean, precisaMigrar: boolean }>}
 */
export async function conferirSenha(senhaDigitada, senhaArmazenada) {
  if (!senhaArmazenada) return { isValida: false, precisaMigrar: false };
  if (senhaArmazenada.startsWith(PREFIXO_HASH_BCRYPT)) {
    return { isValida: await bcrypt.compare(senhaDigitada, senhaArmazenada), precisaMigrar: false };
  }
  const isValida = senhaDigitada === senhaArmazenada;
  return { isValida, precisaMigrar: isValida };
}
