import test from 'node:test';
import assert from 'node:assert/strict';
import { criarLimitadorTentativas } from '../middleware/limitador.js';

test('bloqueia após o máximo de tentativas na janela', () => {
  const limitador = criarLimitadorTentativas({ janelaMs: 1000, maximo: 2 });
  assert.equal(limitador.registrar('a', 0), true);
  assert.equal(limitador.registrar('a', 10), true);
  assert.equal(limitador.registrar('a', 20), false);
});

test('libera depois que a janela passa', () => {
  const limitador = criarLimitadorTentativas({ janelaMs: 1000, maximo: 1 });
  limitador.registrar('a', 0);
  assert.equal(limitador.registrar('a', 2000), true);
});

test('chaves diferentes não se afetam', () => {
  const limitador = criarLimitadorTentativas({ janelaMs: 1000, maximo: 1 });
  limitador.registrar('a', 0);
  assert.equal(limitador.registrar('b', 0), true);
});
