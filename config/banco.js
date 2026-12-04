import pg from 'pg';
import { ambiente } from './ambiente.js';
import { traduzirSql, devolveLinhas, prepararInsert } from './traducao-sql.js';

const REGEX_INSERT = /^\s*INSERT\b/i;
const TIPO_INT8 = 20;

// COUNT/SUM chegam como texto no PostgreSQL; o mysql2 devolvia número.
pg.types.setTypeParser(TIPO_INT8, Number);

/** Em todas as tabelas do schema a primeira coluna é a chave primária. */
function lerInsertId(linhas) {
  return linhas[0] ? Object.values(linhas[0])[0] : 0;
}

/**
 * Executa no formato do mysql2/promise: `[linhas]` para SELECT/RETURNING e
 * `[{ insertId, affectedRows }]` para escrita. Assim os controllers não mudam.
 */
async function executar(executor, sql, params = []) {
  const textoOriginal = prepararInsert(sql);
  const resultado = await executor.query(traduzirSql(textoOriginal), params);
  if (devolveLinhas(sql)) return [resultado.rows, resultado.fields];
  const insertId = REGEX_INSERT.test(sql) ? lerInsertId(resultado.rows) : 0;
  return [{ insertId, affectedRows: resultado.rowCount }];
}

const pool = new pg.Pool({
  connectionString: ambiente.banco.url,
  host: ambiente.banco.host,
  user: ambiente.banco.usuario,
  password: ambiente.banco.senha,
  database: ambiente.banco.nome,
  ssl: ambiente.banco.ssl ? { rejectUnauthorized: true } : false
});

/** Pool bruto do `pg`, usado por quem precisa dele diretamente (armazenamento de sessões). */
export const poolPg = pool;

const conexaoBanco = {
  execute: (sql, params) => executar(pool, sql, params),
  query: (sql, params) => executar(pool, sql, params),
  end: () => pool.end(),
  async getConnection() {
    const cliente = await pool.connect();
    return {
      execute: (sql, params) => executar(cliente, sql, params),
      beginTransaction: () => cliente.query('BEGIN'),
      commit: () => cliente.query('COMMIT'),
      rollback: () => cliente.query('ROLLBACK'),
      release: () => cliente.release()
    };
  }
};

export default conexaoBanco;
