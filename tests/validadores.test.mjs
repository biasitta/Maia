import test from 'node:test';
import assert from 'node:assert/strict';
import { validarEmail, validarSenha, validarObrigatorio } from '../public/scripts/utils/validadores.js';

test('email válido não gera erro', () => assert.equal(validarEmail('a@b.com'), ''));
test('email inválido gera erro', () => assert.notEqual(validarEmail('abc'), ''));
test('senha curta gera erro', () => assert.notEqual(validarSenha('123'), ''));
test('senha com 8+ caracteres é válida', () => assert.equal(validarSenha('12345678'), ''));
test('obrigatório rejeita vazio', () => assert.notEqual(validarObrigatorio('  '), ''));
