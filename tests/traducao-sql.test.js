import test from 'node:test';
import assert from 'node:assert/strict';
import { traduzirSql, prepararInsert, devolveLinhas } from '../config/traducao-sql.js';

test('troca placeholders por numerados', () => {
  assert.equal(traduzirSql('SELECT * FROM usuario WHERE a = ? AND b = ?'), 'SELECT * FROM usuario WHERE a = $1 AND b = $2');
});

test('converte DATE_FORMAT em TO_CHAR seguro', () => {
  const sql = traduzirSql("SELECT DATE_FORMAT(c.data_chamado, '%d/%m/%Y') AS d FROM chamado c");
  assert.match(sql, /TO_CHAR\(\(c\.data_chamado\)::date, 'DD\/MM\/YYYY'\)/);
  assert.doesNotMatch(sql, /DATE_FORMAT/);
});

test('LIKE vira ILIKE para manter busca sem diferenciar maiúsculas', () => {
  assert.match(traduzirSql('SELECT 1 WHERE nome LIKE ?'), /ILIKE \$1/);
});

test('INSERT simples recebe RETURNING *', () => {
  assert.match(prepararInsert('INSERT INTO t (a) VALUES (?)'), /RETURNING \*$/);
});

test('INSERT com RETURNING não é alterado', () => {
  const sql = 'INSERT INTO t (a) VALUES (?) RETURNING a';
  assert.equal(prepararInsert(sql), sql);
});

test('SELECT e RETURNING devolvem linhas; UPDATE não', () => {
  assert.equal(devolveLinhas('SELECT 1'), true);
  assert.equal(devolveLinhas('INSERT INTO t VALUES (1) RETURNING a'), true);
  assert.equal(devolveLinhas('UPDATE t SET a = 1'), false);
});

test('TIME_FORMAT multilinha vira TO_CHAR de hora', () => {
  const sql = traduzirSql("SELECT TIME_FORMAT(\n a.horario,\n '%H:%i'\n) AS h FROM agendamento a");
  assert.match(sql, /TO_CHAR\(\(a\.horario\)::time, 'HH24:MI'\)/);
});

test('DATE_FORMAT ISO usa YYYY-MM-DD', () => {
  assert.match(traduzirSql("SELECT DATE_FORMAT(a.data_agendamento, '%Y-%m-%d') FROM a"), /'YYYY-MM-DD'/);
});
