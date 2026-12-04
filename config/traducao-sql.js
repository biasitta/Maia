const REGEX_PARAMETRO = /\?/g;
const REGEX_FORMATO_DATA = /(?:DATE|TIME)_FORMAT\(\s*([\w.]+)\s*,\s*'([^']+)'\s*\)/gi;
const TOKENS_MYSQL = [['%Y', 'YYYY'], ['%m', 'MM'], ['%d', 'DD'], ['%H', 'HH24'], ['%i', 'MI'], ['%s', 'SS']];
const REGEX_LIKE = /\bLIKE\b/gi;
const REGEX_INSERT = /^\s*INSERT\b/i;
const REGEX_RETURNING = /\bRETURNING\b/i;
const REGEX_SELECT = /^\s*(SELECT|WITH)\b/i;

/** Converte o formato do MySQL (%d/%m/%Y) para o do PostgreSQL (DD/MM/YYYY). */
function converterFormato(formato) {
  return TOKENS_MYSQL.reduce((texto, [mysql, pg]) => texto.replaceAll(mysql, pg), formato);
}

/** Aceita colunas DATE, TIME ou texto ISO sem quebrar (data_chamado é VARCHAR). */
function formatarData(coluna, formato) {
  const formatoPg = converterFormato(formato);
  const isSoHora = !/YYYY|MM|DD/.test(formatoPg.replace('MI', ''));
  if (isSoHora) return `TO_CHAR((${coluna})::time, '${formatoPg}')`;
  return `CASE WHEN (${coluna})::text ~ '^\\d{4}-\\d{2}-\\d{2}' THEN TO_CHAR((${coluna})::date, '${formatoPg}') ELSE (${coluna})::text END`;
}

/** Troca placeholders `?` (MySQL) por `$1, $2...` (PostgreSQL). */
export function trocarParametros(sql) {
  let indice = 0;
  return sql.replace(REGEX_PARAMETRO, () => `$${++indice}`);
}

/**
 * Converte o SQL escrito para MySQL no equivalente PostgreSQL.
 * Mantém os controllers intactos durante a migração de banco.
 */
export function traduzirSql(sql) {
  const comData = sql.replace(REGEX_FORMATO_DATA, (_, coluna, formato) => formatarData(coluna, formato));
  return trocarParametros(comData.replace(REGEX_LIKE, 'ILIKE'));
}

/** Indica se a consulta devolve linhas (SELECT ou RETURNING explícito). */
export function devolveLinhas(sql) {
  return REGEX_SELECT.test(sql) || REGEX_RETURNING.test(sql);
}

/** INSERT sem RETURNING recebe `RETURNING *` para podermos informar o insertId. */
export function prepararInsert(sql) {
  const isInsertSimples = REGEX_INSERT.test(sql) && !REGEX_RETURNING.test(sql);
  return isInsertSimples ? `${sql.trim().replace(/;$/, '')} RETURNING *` : sql;
}
