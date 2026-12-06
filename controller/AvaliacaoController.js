import pool from '../config/banco.js';
import { AGORA_NO_BRASIL } from '../constants/fuso.js';
import { temTabelaAvaliacoes, resumirAvaliacoes } from '../services/avaliacoes.js';

const NOTA_MINIMA = 1;
const NOTA_MAXIMA = 5;
const TAMANHO_MAXIMO_COMENTARIO = 500;
const CODIGO_VIOLACAO_UNICIDADE = '23505';
const STATUS_INDISPONIVEL = 503;
const STATUS_CONFLITO = 409;

function lerAvaliacao(corpo) {
  const nota = Number(corpo.nota);
  const comentario = String(corpo.comentario || '').trim();
  const isNotaValida = Number.isInteger(nota) && nota >= NOTA_MINIMA && nota <= NOTA_MAXIMA;
  if (!isNotaValida) return { erro: `Escolha uma nota de ${NOTA_MINIMA} a ${NOTA_MAXIMA}.` };
  if (comentario.length > TAMANHO_MAXIMO_COMENTARIO) {
    return { erro: `O comentário pode ter até ${TAMANHO_MAXIMO_COMENTARIO} caracteres.` };
  }
  return { nota, comentario: comentario || null };
}

async function buscarConsulta(idAgendamento) {
  const [linhas] = await pool.execute(
    `SELECT usuario_id_usuario, profissional_id_profissional,
            LOWER(COALESCE(status, 'agendado')) AS status,
            ((data_agendamento + horario) <= ${AGORA_NO_BRASIL}) AS ja_ocorreu
       FROM agendamento WHERE id_agendamento = ?`,
    [idAgendamento]
  );
  return linhas[0];
}

const podeAvaliar = (consulta) =>
  !consulta.status.startsWith('cancelad') && (consulta.status === 'realizada' || consulta.ja_ocorreu);

async function recalcularNotaDoProfissional(idProfissional) {
  await pool.execute(
    `UPDATE profissional
        SET avaliacao = (SELECT ROUND(AVG(nota)::numeric, 1) FROM avaliacao_consulta WHERE profissional_id_profissional = ?)
      WHERE id_profissional = ?`,
    [idProfissional, idProfissional]
  );
}

/** A usuária avalia uma consulta sua, depois que ela aconteceu. Uma avaliação por consulta. */
export const avaliarConsulta = async (req, res) => {
  if (!(await temTabelaAvaliacoes())) {
    return res.status(STATUS_INDISPONIVEL).json({ ok: false, erro: 'As avaliações ainda não estão disponíveis.' });
  }
  const avaliacao = lerAvaliacao(req.body);
  if (avaliacao.erro) return res.status(400).json({ ok: false, erro: avaliacao.erro });

  const idAgendamento = Number(req.body.id_agendamento);
  const consulta = Number.isInteger(idAgendamento) ? await buscarConsulta(idAgendamento) : null;
  if (!consulta || Number(consulta.usuario_id_usuario) !== Number(req.session.usuarioId)) {
    return res.status(404).json({ ok: false, erro: 'Consulta não encontrada.' });
  }
  if (!podeAvaliar(consulta)) {
    return res.status(400).json({ ok: false, erro: 'Você poderá avaliar a consulta depois que ela acontecer.' });
  }

  try {
    await pool.execute(
      `INSERT INTO avaliacao_consulta (agendamento_id_agendamento, usuario_id_usuario, profissional_id_profissional, nota, comentario)
       VALUES (?, ?, ?, ?, ?)`,
      [idAgendamento, req.session.usuarioId, consulta.profissional_id_profissional, avaliacao.nota, avaliacao.comentario]
    );
  } catch (erro) {
    if (erro.code !== CODIGO_VIOLACAO_UNICIDADE) throw erro;
    return res.status(STATUS_CONFLITO).json({ ok: false, erro: 'Você já avaliou esta consulta.' });
  }

  await recalcularNotaDoProfissional(consulta.profissional_id_profissional);
  return res.status(201).json({ ok: true, mensagem: 'Obrigada pela sua avaliação!' });
};

/** Resumo público (sem identificar quem avaliou), mostrado no perfil do profissional. */
export const resumoDoProfissional = async (req, res) => {
  const idProfissional = Number.parseInt(req.params.id, 10);
  if (Number.isNaN(idProfissional)) return res.status(400).json({ erro: 'Profissional inválido.' });
  return res.json(await resumirAvaliacoes(idProfissional));
};

/** O próprio profissional vê as avaliações que recebeu. */
export const minhasAvaliacoes = async (req, res) => res.json(await resumirAvaliacoes(req.session.profissionalId));
