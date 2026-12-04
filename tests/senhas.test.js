import test from 'node:test';
import assert from 'node:assert/strict';
import { conferirSenha, gerarHashSenha } from '../services/senhas.js';

test('aceita senha correta com hash bcrypt', async () => {
  const hash = await gerarHashSenha('segredo123');
  assert.deepEqual(await conferirSenha('segredo123', hash), { isValida: true, precisaMigrar: false });
});

test('recusa senha errada com hash', async () => {
  const hash = await gerarHashSenha('segredo123');
  assert.equal((await conferirSenha('outra', hash)).isValida, false);
});

test('aceita texto puro legado e pede migração', async () => {
  assert.deepEqual(await conferirSenha('abc', 'abc'), { isValida: true, precisaMigrar: true });
});

test('recusa texto puro errado sem migrar', async () => {
  assert.deepEqual(await conferirSenha('x', 'abc'), { isValida: false, precisaMigrar: false });
});

test('recusa quando não há senha gravada', async () => {
  assert.equal((await conferirSenha('x', null)).isValida, false);
});
