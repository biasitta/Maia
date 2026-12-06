import pool from '../config/banco.js';

let isTabelaConfirmada = false;

/**
 * A tabela vem da migração database/migracao-avaliacoes.sql. Enquanto ela não existir,
 * o restante do sistema continua funcionando sem avaliações. Só guardamos o "sim".
 */
export async function temTabelaAvaliacoes() {
  if (isTabelaConfirmada) return true;
  try {
    const [linhas] = await pool.execute(
      "SELECT 1 FROM information_schema.tables WHERE table_name = 'avaliacao_consulta'"
    );
    isTabelaConfirmada = linhas.length > 0;
  } catch {
    isTabelaConfirmada = false;
  }
  return isTabelaConfirmada;
}

const LIMITE_COMENTARIOS_RECENTES = 5;

/** Média, total e últimos comentários (sem identificar quem avaliou). */
export async function resumirAvaliacoes(idProfissional) {
  if (!(await temTabelaAvaliacoes())) return { media: null, total: 0, recentes: [] };

  const [[resumo]] = await pool.execute(
    `SELECT COUNT(*) AS total, ROUND(AVG(nota)::numeric, 1) AS media
       FROM avaliacao_consulta WHERE profissional_id_profissional = ?`,
    [idProfissional]
  );
  const [recentes] = await pool.execute(
    `SELECT nota, comentario, TO_CHAR(data_avaliacao, 'DD/MM/YYYY') AS data
       FROM avaliacao_consulta
      WHERE profissional_id_profissional = ? AND comentario IS NOT NULL AND comentario <> ''
      ORDER BY data_avaliacao DESC
      LIMIT ${LIMITE_COMENTARIOS_RECENTES}`,
    [idProfissional]
  );
  return { media: resumo.media === null ? null : Number(resumo.media), total: Number(resumo.total), recentes };
}
