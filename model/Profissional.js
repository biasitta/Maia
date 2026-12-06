
import pool from "../config/banco.js";
import { temTabelaAvaliacoes } from "../services/avaliacoes.js";

/** Colunas que podem ser vistas por qualquer usuária. Nunca inclua `senha` nem `email` de login. */
const COLUNAS_PUBLICAS = `id_profissional, profissional_nome, registro, especialidade, sub, abordagem,
    atendimento, profissional_endereco, profissional_telefone, disponibilidade, tempo, idiomas,
    publico, avaliacao, experiencia, ativo, foto`;

// ==========================================
// BUSCAR TODOS OS PROFISSIONAIS
// ==========================================
/** Acrescenta o total de avaliações quando a tabela existe (migração database/migracao-avaliacoes.sql). */
async function colunasComTotal() {
    const total = (await temTabelaAvaliacoes())
        ? "(SELECT COUNT(*) FROM avaliacao_consulta ac WHERE ac.profissional_id_profissional = profissional.id_profissional)"
        : "0";
    return `${COLUNAS_PUBLICAS}, ${total} AS total_avaliacoes`;
}

export const buscarTodosOsProfissionais = async () => {
    const [linhas] = await pool.execute(
        `SELECT ${await colunasComTotal()} FROM profissional WHERE ativo = 1 ORDER BY profissional_nome`
    );

    return linhas;
};

// ==========================================
// BUSCAR PROFISSIONAL POR ID
// ==========================================
export const buscarProfissionalPorId = async (id) => {
    const [linhas] = await pool.execute(
        `SELECT ${await colunasComTotal()}
         FROM profissional
         WHERE id_profissional = ? AND ativo = 1`,
        [id]
    );

    return linhas[0] || null;
};

// ==========================================
// BUSCAR PROFISSIONAL POR EMAIL
// ==========================================
export const buscarProfissionalPorEmail = async (email) => {
    const [linhas] = await pool.execute(
        `SELECT *
         FROM profissional
         WHERE email = ?`,
        [email]
    );

    return linhas[0] || null;
};

// ==========================================
// CADASTRAR PROFISSIONAL
// ==========================================
export const criarProfissional = async (dados) => {
    const {
        nome,
        especialidade,
        email,
        senha,
        foto,
        disponibilidade,
        tempo_atendimento,
        modalidade
    } = dados;

    const [resultado] = await pool.execute(
        `INSERT INTO profissional
        (
            nome,
            especialidade,
            email,
            senha,
            foto,
            disponibilidade,
            tempo_atendimento,
            modalidade
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            nome,
            especialidade,
            email,
            senha,
            foto || "default.png",
            disponibilidade || null,
            tempo_atendimento || "30min",
            modalidade || "ambos"
        ]
    );

    return resultado.insertId;
};

// ==========================================
// BUSCAR AGENDAMENTOS DO PROFISSIONAL
// ==========================================
export const buscarAgendamentosPorProfissional = async (idProfissional) => {
    const [consultas] = await pool.execute(
        `SELECT
            a.id_agendamento,
            a.USUARIO_id_usuario,
            a.PROFISSIONAL_id_profissional,

            DATE_FORMAT(
                a.data_agendamento,
                '%Y-%m-%d'
            ) AS data_agendamento,

            DATE_FORMAT(
                a.data_agendamento,
                '%d/%m/%Y'
            ) AS data_formatada,

            TIME_FORMAT(
                a.horario,
                '%H:%i'
            ) AS horario,

            a.tipo_atendimento,

            COALESCE(
                a.status,
                'Agendado'
            ) AS status,

            COALESCE(
                a.observacoes,
                'Nenhuma.'
            ) AS observacoes,

            a.email_paciente,
            a.nome_paciente,
            a.telefone_paciente,
            a.endereco_profissional

        FROM agendamento a

        WHERE a.PROFISSIONAL_id_profissional = ?

        ORDER BY
            a.data_agendamento DESC,
            a.horario ASC`,
        [idProfissional]
    );

    return consultas;
};

// ==========================================
// ATUALIZAR STATUS DO AGENDAMENTO
// ==========================================
export const atualizarStatusAgendamentoBanco = async (
    id_agendamento,
    status
) => {
    const [resultado] = await pool.execute(
        `UPDATE agendamento
         SET status = ?
         WHERE id_agendamento = ?`,
        [status, id_agendamento]
    );

    return resultado.affectedRows;
};


// ==========================================
// HORÁRIOS JÁ OCUPADOS DE UM PROFISSIONAL EM UMA DATA
// ==========================================
export const buscarHorariosOcupados = async (idProfissional, dataIso) => {
    const [linhas] = await pool.execute(
        `SELECT TO_CHAR(horario, 'HH24:MI') AS hora
           FROM agendamento
          WHERE profissional_id_profissional = ?
            AND data_agendamento = ?
            AND LOWER(COALESCE(status, 'agendado')) NOT LIKE 'cancelad%'`,
        [idProfissional, dataIso]
    );

    return linhas.map((linha) => linha.hora);
};
