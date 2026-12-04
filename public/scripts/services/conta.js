import { MENSAGENS } from '../constants/textos.js';
import { requisitar } from './http.js';

/** Exclui a conta da usuária logada, confirmando com a senha atual. */
export async function excluirConta(senha) {
  try {
    const resposta = await fetch('/cliente/conta', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ senha })
    });
    const dados = await resposta.json();
    return { ok: resposta.ok && dados.ok, erro: dados.erro };
  } catch {
    return { ok: false, erro: MENSAGENS.ERRO_CONEXAO };
  }
}

const POST = 'POST';

/** Pede ao servidor um código de 6 dígitos, enviado ao e-mail da conta. */
export const solicitarCodigoSenha = () => requisitar('/cliente/senha/codigo', { metodo: POST });

export const alterarSenha = ({ codigo, novaSenha }) =>
  requisitar('/cliente/senha/alterar', { metodo: POST, corpo: { codigo, novaSenha } });
