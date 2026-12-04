import test from 'node:test';
import assert from 'node:assert/strict';
import { sugerirProfissionais } from '../public/scripts/features/painel/sugestao-profissionais.js';
import { gerarNovidades, descobrirTrimestre } from '../public/scripts/features/painel/novidades.js';

const lista = [
  { id: 1, especialidade: 'Nutrição', avaliacao: '4.2' },
  { id: 2, especialidade: 'Psicologia', avaliacao: '4.9' },
  { id: 3, especialidade: 'Obstetrícia', avaliacao: '4.5' },
  { id: 4, especialidade: 'Fisioterapia', avaliacao: '5.0' }
];

test('gestante vê primeiro obstetra e psicologia', () => {
  const ids = sugerirProfissionais(lista, 'gestante').map((p) => p.id);
  assert.deepEqual(ids, [2, 3, 1]);
});

test('puérpera vê psicologia antes do restante', () => {
  assert.equal(sugerirProfissionais(lista, 'puerpera')[0].id, 2);
});

test('limita ao número pedido', () => assert.equal(sugerirProfissionais(lista, 'gestante', 2).length, 2));

test('trimestres pelas semanas', () => {
  assert.deepEqual([5, 13, 14, 27, 28, 40].map(descobrirTrimestre), [1, 1, 2, 2, 3, 3]);
});

test('novidades usam a semana e a próxima consulta', () => {
  const novidades = gerarNovidades({
    perfil: { Fase: 'gestante', SemanasGestacao: 30 },
    consultas: [{ status: 'Agendado', data_agendamento: '2026-12-10', data_formatada: '10/12/2026', horario: '10:00', profissional_nome: 'Dra. Ana' }],
    hojeIso: '2026-12-03'
  });
  assert.match(novidades[0].titulo, /Semana 30, 3º trimestre/);
  assert.match(novidades[1].texto, /10\/12\/2026 às 10:00, com Dra\. Ana/);
  assert.ok(novidades.length <= 4);
});

test('consulta cancelada não vira próxima consulta', () => {
  const novidades = gerarNovidades({
    perfil: { Fase: 'puerpera' },
    consultas: [{ status: 'Cancelado', data_agendamento: '2026-12-10', data_formatada: '10/12/2026', horario: '10:00', profissional_nome: 'X' }],
    hojeIso: '2026-12-03'
  });
  assert.match(novidades[1].titulo, /Nenhuma consulta/);
});
