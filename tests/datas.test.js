import test from 'node:test';
import assert from 'node:assert/strict';
import { formatarDataIso, primeiroNome } from '../public/scripts/utils/datas.js';

test('formata data ISO com horário', () => assert.equal(formatarDataIso('2026-11-30T03:00:00.000Z'), '30/11/2026'));
test('formata data ISO simples', () => assert.equal(formatarDataIso('2026-01-05'), '05/01/2026'));
test('data inválida vira vazio', () => assert.equal(formatarDataIso('abc'), ''));
test('primeiro nome', () => assert.equal(primeiroNome('  Maria da Silva '), 'Maria'));
