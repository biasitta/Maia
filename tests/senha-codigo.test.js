import test from 'node:test';
import assert from 'node:assert/strict';
import { gerarCodigo, gerarTokenDoCodigo } from '../services/codigos.js';

test('token é determinístico e amarrado à usuária', () => {
  assert.equal(gerarTokenDoCodigo(7, '123456'), gerarTokenDoCodigo(7, '123456'));
  assert.notEqual(gerarTokenDoCodigo(7, '123456'), gerarTokenDoCodigo(8, '123456'));
});

test('token não revela o código e tem 64 caracteres', () => {
  const token = gerarTokenDoCodigo(7, '123456');
  assert.equal(token.includes('123456'), false);
  assert.equal(token.length, 64);
});

test('código gerado tem 6 dígitos', () => {
  for (let i = 0; i < 50; i += 1) assert.match(gerarCodigo(), /^\d{6}$/);
});
