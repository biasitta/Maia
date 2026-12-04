import test from 'node:test';
import assert from 'node:assert/strict';
import {
  interpretarDisponibilidade, gerarHorarios, filtrarHorariosLivres, lerDuracaoMinutos
} from '../public/scripts/features/agendamento/disponibilidade.js';

test('lê intervalo de dias e horas', () => {
  const r = interpretarDisponibilidade('Segunda a sexta, 9h às 18h');
  assert.deepEqual(r.dias.sort(), [1, 2, 3, 4, 5]);
  assert.deepEqual([r.inicio, r.fim], ['09:00', '18:00']);
});

test('lê dias soltos e horário com minutos', () => {
  const r = interpretarDisponibilidade('Terças e quintas, das 14h às 19h, e aos domingos à tarde.');
  assert.deepEqual(r.dias.sort(), [0, 2, 4]);
  assert.deepEqual([r.inicio, r.fim], ['14:00', '19:00']);
});

test('sem informação usa dias úteis das 9h às 18h', () => {
  const r = interpretarDisponibilidade('A combinar');
  assert.deepEqual(r.dias, [1, 2, 3, 4, 5]);
  assert.deepEqual([r.inicio, r.fim], ['09:00', '18:00']);
});

test('duração lida do texto, com padrão de 60 minutos', () => {
  assert.equal(lerDuracaoMinutos('50 minutos'), 50);
  assert.equal(lerDuracaoMinutos(''), 60);
});

test('gera horários que comportam a consulta', () => {
  assert.deepEqual(gerarHorarios({ inicio: '09:00', fim: '12:00', duracaoMin: 50 }), ['09:00', '10:00', '11:00']);
});

test('remove ocupados e horários próximos hoje', () => {
  const agora = new Date(2026, 10, 30, 10, 15);
  const livres = filtrarHorariosLivres({
    horarios: ['09:00', '10:00', '11:00', '12:00', '13:00'], ocupados: ['12:00'], dataIso: '2026-11-30', agora
  });
  assert.deepEqual(livres, ['13:00']);
});

test('em outros dias só remove ocupados', () => {
  const agora = new Date(2026, 10, 30, 10, 15);
  assert.deepEqual(
    filtrarHorariosLivres({ horarios: ['09:00', '10:00'], ocupados: ['10:00'], dataIso: '2026-12-01', agora }),
    ['09:00']
  );
});
