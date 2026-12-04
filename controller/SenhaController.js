import pool from '../config/banco.js';
import { gerarHashSenha } from '../services/senhas.js';
import { enviarEmailComCodigo } from '../services/email-codigos.js';
import { gerarCodigo, gerarTokenDoCodigo } from '../services/codigos.js';
import { criarLimitadorTentativas } from '../middleware/limitador.js';

const TAMANHO_SENHA_MINIMO = 8;
const VALIDADE_CODIGO_MINUTOS = 15;
const INTERVALO_ENVIO_MS = 60 * 1000;
const STATUS_MUITAS_TENTATIVAS = 429;
const limitadorEnvio = criarLimitadorTentativas({ janelaMs: INTERVALO_ENVIO_MS, maximo: 1 });
const limitadorConfirmacao = criarLimitadorTentativas({ janelaMs: 15 * 60 * 1000, maximo: 5 });

async function buscarUsuaria(email) {
  const [linhas] = await pool.execute('SELECT id_usuario, paciente_nome FROM usuario WHERE email = ?', [email]);
  return linhas[0];
}

export const solicitarCodigoSenha = async (req, res) => {
  const usuaria = await buscarUsuaria(req.session.usuarioEmail);
  if (!usuaria) return res.status(404).json({ ok: false, erro: 'Conta não encontrada.' });
  if (!limitadorEnvio.registrar(String(usuaria.id_usuario))) {
    return res.status(STATUS_MUITAS_TENTATIVAS).json({ ok: false, erro: 'Aguarde um minuto para pedir um novo código.' });
  }

  const codigo = gerarCodigo();
  await pool.execute('UPDATE recuperacao_senha SET utilizado = 1 WHERE usuario_id_usuario = ? AND utilizado = 0', [usuaria.id_usuario]);
  await pool.execute(
    `INSERT INTO recuperacao_senha (usuario_id_usuario, token, data_expiracao, utilizado)
     VALUES (?, ?, NOW() + INTERVAL '${VALIDADE_CODIGO_MINUTOS} minutes', 0)`,
    [usuaria.id_usuario, gerarTokenDoCodigo(usuaria.id_usuario, codigo)]
  );

  const isEnviado = await enviarEmailComCodigo({
    para: req.session.usuarioEmail,
    nome: usuaria.paciente_nome || 'Maia',
    codigo,
    assunto: 'Código para alterar sua senha - Maia',
    titulo: 'Alteração de senha',
    instrucao: `Use o código abaixo para criar uma nova senha. Ele vale por ${VALIDADE_CODIGO_MINUTOS} minutos:`
  });
  if (!isEnviado) {
    return res.status(502).json({ ok: false, erro: 'Não foi possível enviar o e-mail agora. Tente novamente em instantes.' });
  }
  return res.json({ ok: true });
};

export const alterarSenhaComCodigo = async (req, res) => {
  const usuaria = await buscarUsuaria(req.session.usuarioEmail);
  if (!usuaria) return res.status(404).json({ ok: false, erro: 'Conta não encontrada.' });
  if (!limitadorConfirmacao.registrar(String(usuaria.id_usuario))) {
    return res.status(STATUS_MUITAS_TENTATIVAS).json({ ok: false, erro: 'Muitas tentativas. Aguarde alguns minutos.' });
  }

  const codigo = String(req.body.codigo || '').trim();
  const novaSenha = String(req.body.novaSenha || '');
  if (novaSenha.length < TAMANHO_SENHA_MINIMO) {
    return res.status(400).json({ ok: false, erro: `A nova senha deve ter pelo menos ${TAMANHO_SENHA_MINIMO} caracteres.` });
  }

  const [validos] = await pool.execute(
    `SELECT id_recuperacao FROM recuperacao_senha
      WHERE usuario_id_usuario = ? AND token = ? AND utilizado = 0 AND data_expiracao > NOW()`,
    [usuaria.id_usuario, gerarTokenDoCodigo(usuaria.id_usuario, codigo)]
  );
  if (validos.length === 0) return res.status(400).json({ ok: false, erro: 'Código inválido ou expirado.' });

  await pool.execute('UPDATE usuario SET senha = ? WHERE id_usuario = ?', [await gerarHashSenha(novaSenha), usuaria.id_usuario]);
  await pool.execute('UPDATE recuperacao_senha SET utilizado = 1 WHERE id_recuperacao = ?', [validos[0].id_recuperacao]);
  return res.json({ ok: true, mensagem: 'Senha alterada com sucesso.' });
};
