import pool from '../config/banco.js';
import { ambiente } from '../config/ambiente.js';
import { PERFIS } from '../constants/perfis.js';
import {
  PAPEIS_SALA, TIPOS_SINAL, TAMANHO_MAXIMO_CHAT, TAMANHO_MAXIMO_SINAL,
  LIMITE_SINAIS_POR_LEITURA, STATUS_SEM_SALA, MODALIDADE_ONLINE
} from '../constants/telemedicina.js';

const STATUS_NAO_ENCONTRADA = 404;
const STUN_PUBLICO = 'stun:stun.l.google.com:19302';

const SQL_CONSULTAS_BASE = `
  SELECT a.id_agendamento, TO_CHAR(a.data_agendamento, 'YYYY-MM-DD') AS data,
         TO_CHAR(a.horario, 'HH24:MI') AS hora, a.tipo_atendimento, COALESCE(a.status, 'Agendado') AS status,`;

const SQL_CONSULTAS_USUARIO = `${SQL_CONSULTAS_BASE}
         p.profissional_nome AS outro_nome, p.especialidade AS outro_detalhe, p.foto AS outro_foto
    FROM agendamento a
    JOIN profissional p ON p.id_profissional = a.profissional_id_profissional
   WHERE a.usuario_id_usuario = ? AND a.data_agendamento >= CURRENT_DATE - 1
   ORDER BY a.data_agendamento, a.horario`;

const SQL_CONSULTAS_PROFISSIONAL = `${SQL_CONSULTAS_BASE}
         a.nome_paciente AS outro_nome, 'Paciente' AS outro_detalhe, NULL AS outro_foto
    FROM agendamento a
   WHERE a.profissional_id_profissional = ? AND a.data_agendamento >= CURRENT_DATE - 1
   ORDER BY a.data_agendamento, a.horario`;

/** Descobre o papel da pessoa logada nesta consulta; null se ela não participa. */
async function obterParticipacao(req, idBruto) {
  const id = Number(idBruto);
  if (!Number.isInteger(id)) return null;

  const [linhas] = await pool.execute(
    `SELECT usuario_id_usuario, profissional_id_profissional, tipo_atendimento, COALESCE(status, 'Agendado') AS status
       FROM agendamento WHERE id_agendamento = ?`,
    [id]
  );
  const consulta = linhas[0];
  if (!consulta) return null;

  const { tipoUsuario, usuarioId, profissionalId } = req.session;
  const isUsuaria = tipoUsuario === PERFIS.USUARIO && Number(consulta.usuario_id_usuario) === Number(usuarioId);
  const isProfissional =
    tipoUsuario === PERFIS.PROFISSIONAL && Number(consulta.profissional_id_profissional) === Number(profissionalId);
  if (!isUsuaria && !isProfissional) return null;

  const isSalaAberta =
    String(consulta.tipo_atendimento).toLowerCase() === MODALIDADE_ONLINE &&
    !STATUS_SEM_SALA.includes(String(consulta.status).toLowerCase());
  return { id, isSalaAberta, papel: isUsuaria ? PAPEIS_SALA.USUARIO : PAPEIS_SALA.PROFISSIONAL };
}

export const listarConsultas = async (req, res) => {
  const isProfissional = req.session.tipoUsuario === PERFIS.PROFISSIONAL;
  const sql = isProfissional ? SQL_CONSULTAS_PROFISSIONAL : SQL_CONSULTAS_USUARIO;
  const dono = isProfissional ? req.session.profissionalId : req.session.usuarioId;
  const [consultas] = await pool.execute(sql, [dono]);
  res.json({ papel: isProfissional ? PAPEIS_SALA.PROFISSIONAL : PAPEIS_SALA.USUARIO, consultas });
};

export const obterConfiguracaoRtc = (req, res) => {
  const { url, usuario, credencial } = ambiente.turn;
  const iceServers = [{ urls: STUN_PUBLICO }];
  if (url) iceServers.push({ urls: url, username: usuario, credential: credencial });
  res.json({ iceServers });
};

export const enviarSinal = async (req, res) => {
  const participacao = await obterParticipacao(req, req.params.id);
  if (!participacao?.isSalaAberta) {
    return res.status(STATUS_NAO_ENCONTRADA).json({ ok: false, erro: 'Sala indisponível para esta consulta.' });
  }

  const { tipo, payload } = req.body;
  const limite = tipo === 'chat' ? TAMANHO_MAXIMO_CHAT : TAMANHO_MAXIMO_SINAL;
  const texto = typeof payload === 'string' ? payload : JSON.stringify(payload ?? {});
  if (!TIPOS_SINAL.includes(tipo) || texto.length > limite || (tipo === 'chat' && !texto.trim())) {
    return res.status(400).json({ ok: false, erro: 'Mensagem inválida.' });
  }

  const [resultado] = await pool.execute(
    `INSERT INTO sala_sinal (agendamento_id_agendamento, remetente, tipo, payload) VALUES (?, ?, ?, ?)`,
    [participacao.id, participacao.papel, tipo, texto]
  );
  if (tipo === 'pronto') await limparSinaisAntigos();
  return res.status(201).json({ ok: true, id: resultado.insertId });
};

/** Sinais de conexão duram horas; o chat é guardado por mais tempo. */
async function limparSinaisAntigos() {
  await pool.execute(`DELETE FROM sala_sinal WHERE tipo <> 'chat' AND criado_em < NOW() - INTERVAL '2 hours'`);
  await pool.execute(`DELETE FROM sala_sinal WHERE criado_em < NOW() - INTERVAL '7 days'`);
}

export const lerSinais = async (req, res) => {
  const participacao = await obterParticipacao(req, req.params.id);
  if (!participacao) {
    return res.status(STATUS_NAO_ENCONTRADA).json({ ok: false, erro: 'Sala indisponível para esta consulta.' });
  }

  const depois = Number(req.query.depois) || 0;
  const [sinais] = await pool.execute(
    `SELECT id_sinal AS id, remetente, tipo, payload,
            EXTRACT(EPOCH FROM (NOW() - criado_em))::int AS idade_s
       FROM sala_sinal
      WHERE agendamento_id_agendamento = ? AND id_sinal > ?
        AND (remetente <> ? OR tipo = 'chat')
        AND (tipo = 'chat' OR criado_em > NOW() - INTERVAL '2 hours')
      ORDER BY id_sinal
      LIMIT ${LIMITE_SINAIS_POR_LEITURA}`,
    [participacao.id, depois, participacao.papel]
  );
  res.json({ papel: participacao.papel, isSalaAberta: participacao.isSalaAberta, sinais });
};
