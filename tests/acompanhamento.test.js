import test from 'node:test';
import assert from 'node:assert/strict';
import { avaliarRegistro, NIVEIS } from '../public/scripts/features/diario/acompanhamento.js';

const hojeIso = '2026-12-03';
const dificil = (data, emocao = 'Triste') => ({ data_iso: data, emocao });

test('humor positivo não aciona o assistente', () => {
  assert.equal(avaliarRegistro({ emocao: 'Feliz', texto: '', registros: [], hojeIso }).nivel, NIVEIS.NENHUM);
});

test('cansaço sozinho não aciona o assistente', () => {
  assert.equal(avaliarRegistro({ emocao: 'Cansada', texto: '', registros: [], hojeIso }).nivel, NIVEIS.NENHUM);
});

test('tristeza gera pergunta acolhedora com o nome', () => {
  const r = avaliarRegistro({ emocao: 'Triste', texto: '', registros: [dificil('2026-12-03')], hojeIso, nome: 'Maria Souza' });
  assert.equal(r.nivel, NIVEIS.ATENCAO);
  assert.match(r.mensagem, /Oi, Maria\./);
  assert.match(r.mensagem, /triste/);
});

test('três dias difíceis seguidos geram alerta com CVV', () => {
  const registros = [dificil('2026-12-03', 'Ansiosa'), dificil('2026-12-02'), dificil('2026-12-01', 'Sozinha')];
  const r = avaliarRegistro({ emocao: 'Ansiosa', texto: '', registros, hojeIso });
  assert.equal(r.nivel, NIVEIS.ALERTA);
  assert.match(r.mensagem, /188/);
});

test('registros difíceis antigos não contam', () => {
  const registros = [dificil('2026-12-03'), dificil('2026-11-01'), dificil('2026-10-01')];
  assert.equal(avaliarRegistro({ emocao: 'Triste', texto: '', registros, hojeIso }).nivel, NIVEIS.ATENCAO);
});

test('frase de risco no texto gera alerta com CVV e SAMU, mesmo com acento', () => {
  const r = avaliarRegistro({ emocao: 'Feliz', texto: 'Hoje eu NÃO AGUENTO mais', registros: [], hojeIso });
  assert.equal(r.nivel, NIVEIS.ALERTA);
  assert.match(r.mensagem, /188/);
  assert.match(r.mensagem, /192/);
});
