import db from "../config/banco.js";

const FUSO = "America/Sao_Paulo";
// O servidor roda em UTC: sem o fuso, registros feitos à noite cairiam no dia seguinte.
const HOJE_NO_BRASIL = `(NOW() AT TIME ZONE '${FUSO}')::date`;
const HORA_NO_BRASIL = `(NOW() AT TIME ZONE '${FUSO}')::time(0)`;

let consultaColunaHora = null;

/** A coluna hora_registro vem da migração database/migracao-diario-hora.sql; sem ela o diário segue funcionando. */
function temColunaHora() {
    consultaColunaHora ??= db
        .query(`SELECT 1 FROM information_schema.columns
                 WHERE table_name = 'diario_emocional' AND column_name = 'hora_registro'`)
        .then(([linhas]) => linhas.length > 0)
        .catch(() => false);
    return consultaColunaHora;
}

async function inserirRegistro({ idUsuario, texto, emocao }) {
    if (await temColunaHora()) {
        return db.query(
            `INSERT INTO diario_emocional (usuario_id_usuario, data_registro, hora_registro, texto, emocao)
             VALUES (?, ${HOJE_NO_BRASIL}, ${HORA_NO_BRASIL}, ?, ?)`,
            [idUsuario, texto, emocao]
        );
    }
    return db.query(
        `INSERT INTO diario_emocional (usuario_id_usuario, data_registro, texto, emocao)
         VALUES (?, ${HOJE_NO_BRASIL}, ?, ?)`,
        [idUsuario, texto, emocao]
    );
}

const DiarioController = {
    async obterIdUsuario(req) {
        if (!req.session) return null;

        const idDireto = req.session.usuario?.id || 
                         req.session.usuario?.id_usuario || 
                         req.session.cliente?.id || 
                         req.session.cliente?.id_usuario || 
                         req.session.id_usuario || 
                         req.session.usuarioId;

        if (idDireto) return idDireto;

        const email = req.session.usuarioEmail || req.session.usuario?.email;
        if (email) {
            try {
                const [rows] = await db.query(
                    "SELECT id_usuario FROM usuario WHERE email = ?", 
                    [email]
                );
                if (rows && rows.length > 0) {
                    return rows[0].id_usuario;
                }
            } catch (erro) {
                console.error("Erro ao procurar id_usuario pelo e-mail:", erro);
            }
        }

        return null;
    },

    async salvar(req, res) {
        try {
            const idUsuario = await DiarioController.obterIdUsuario(req);
            const { texto, emocao } = req.body;

            if (!idUsuario) {
                return res.status(401).json({ mensagem: "Usuário não autenticado." });
            }

            // Tratamento para não enviar NULL para a coluna 'texto'
            const textoTratado = (texto && texto.trim() !== "") ? texto.trim() : "";

            // Garante que pelo menos um dos dois campos (texto ou emoção) foi enviado
            if (!textoTratado && !emocao) {
                return res.status(400).json({ mensagem: "Selecione um humor ou digite uma mensagem." });
            }

            await inserirRegistro({ idUsuario, texto: textoTratado, emocao: emocao || null });
            return res.status(201).json({ mensagem: "Registro salvo com sucesso!" });
        } catch (erro) {
            console.error("Erro ao salvar diário:", erro);
            return res.status(500).json({ mensagem: "Erro interno no servidor ao salvar registro." });
        }
    },

    async listar(req, res) {
        try {
            const idUsuario = await DiarioController.obterIdUsuario(req);

            if (!idUsuario) {
                return res.status(401).json({ mensagem: "Usuário não autenticado." });
            }

            const colunaHora = (await temColunaHora())
                ? "TO_CHAR(hora_registro, 'HH24:MI')"
                : "NULL";
            const [registros] = await db.query(`
                SELECT id_diario, data_registro, TO_CHAR(data_registro, 'YYYY-MM-DD') AS data_iso,
                       ${colunaHora} AS hora, texto, emocao
                  FROM diario_emocional
                 WHERE usuario_id_usuario = ?
                 ORDER BY data_registro DESC, id_diario DESC
            `, [idUsuario]);

            return res.json(registros);
        } catch (erro) {
            console.error("Erro ao buscar histórico do diário:", erro);
            return res.status(500).json({ mensagem: "Erro ao buscar histórico do diário." });
        }
    },

    /** Só os registros de hoje podem ser alterados; dias passados e futuros ficam somente para leitura. */
    async atualizar(req, res) {
        try {
            const idUsuario = await DiarioController.obterIdUsuario(req);
            if (!idUsuario) {
                return res.status(401).json({ mensagem: "Usuário não autenticado." });
            }

            const idRegistro = Number.parseInt(req.params.id, 10);
            const texto = String(req.body.texto || "").trim();
            const emocao = req.body.emocao || null;
            if (Number.isNaN(idRegistro) || (!texto && !emocao)) {
                return res.status(400).json({ mensagem: "Selecione um humor ou digite uma mensagem." });
            }

            const [resultado] = await db.query(`
                UPDATE diario_emocional SET texto = ?, emocao = ?
                 WHERE id_diario = ? AND usuario_id_usuario = ?
                   AND data_registro = ${HOJE_NO_BRASIL}
            `, [texto, emocao, idRegistro, idUsuario]);

            if (resultado.affectedRows === 0) {
                return res.status(403).json({ mensagem: "Só é possível alterar registros de hoje." });
            }
            return res.json({ mensagem: "Registro atualizado." });
        } catch (erro) {
            console.error("Erro ao atualizar diário:", erro);
            return res.status(500).json({ mensagem: "Erro interno ao atualizar o registro." });
        }
    }
};

export default DiarioController;
