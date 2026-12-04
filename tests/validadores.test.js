import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validarEmail, validarSenha, validarObrigatorio, validarTelefone, validarSemanas,
  validarDataNascimento, validarConsentimento
} from '../public/scripts/utils/validadores.js';

test('email válido não gera erro', () => assert.equal(validarEmail('a@b.com'), ''));
test('email inválido gera erro', () => assert.notEqual(validarEmail('abc'), ''));
test('senha curta gera erro', () => assert.notEqual(validarSenha('123'), ''));
test('senha com 8+ caracteres é válida', () => assert.equal(validarSenha('12345678'), ''));
test('obrigatório rejeita vazio', () => assert.notEqual(validarObrigatorio('  '), ''));

test('telefone com DDD é válido', () => assert.equal(validarTelefone('(19) 91234-5678'), ''));
test('telefone sem DDD é inválido', () => assert.notEqual(validarTelefone('1234'), ''));
test('semanas acima de 42 são inválidas', () => assert.notEqual(validarSemanas('50'), ''));
test('semanas vazias são aceitas', () => assert.equal(validarSemanas(''), ''));
test('data futura é inválida', () => assert.notEqual(validarDataNascimento('2099-01-01'), ''));
test('data adulta é válida', () => assert.equal(validarDataNascimento('1995-05-10'), ''));
test('consentimento é obrigatório', () => assert.notEqual(validarConsentimento(false), ''));
