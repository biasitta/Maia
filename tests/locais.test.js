import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classificarElemento, normalizarLocais, montarEndereco, distanciaKm, formatarDistancia, linkTelefone
} from '../public/scripts/features/rede-apoio/locais.js';

test('classifica hospital, maternidade, social e clínica', () => {
  assert.equal(classificarElemento({ amenity: 'hospital' }), 'hospital');
  assert.equal(classificarElemento({ amenity: 'clinic', name: 'Maternidade Central' }), 'hospital');
  assert.equal(classificarElemento({ amenity: 'social_facility' }), 'social');
  assert.equal(classificarElemento({ amenity: 'clinic' }), 'saude');
  assert.equal(classificarElemento({ healthcare: 'psychotherapist' }), 'mental');
  assert.equal(classificarElemento({ amenity: 'cafe' }), null);
});

test('monta endereço só com o que existe', () => {
  assert.equal(montarEndereco({ 'addr:street': 'Rua A', 'addr:housenumber': '10', 'addr:city': 'Campinas' }), 'Rua A, 10 - Campinas');
  assert.equal(montarEndereco({}), '');
});

test('normaliza, ignora sem nome e ordena por distância', () => {
  const centro = { lat: -22.9, lon: -47.06 };
  const resposta = { elements: [
    { type: 'node', id: 1, lat: -22.95, lon: -47.06, tags: { amenity: 'hospital', name: 'Longe' } },
    { type: 'way', id: 2, center: { lat: -22.901, lon: -47.06 }, tags: { amenity: 'clinic', name: 'Perto' } },
    { type: 'node', id: 3, lat: -22.9, lon: -47.06, tags: { amenity: 'hospital' } }
  ] };
  const locais = normalizarLocais(resposta, centro);
  assert.deepEqual(locais.map((l) => l.nome), ['Perto', 'Longe']);
});

test('distância entre pontos iguais é zero', () => assert.equal(distanciaKm({ lat: 1, lon: 1 }, { lat: 1, lon: 1 }), 0));
test('formata distância curta e longa', () => {
  assert.equal(formatarDistancia(0.35), '350 m');
  assert.equal(formatarDistancia(2.46), '2,5 km');
});
test('limpa o telefone para o link tel:', () => assert.equal(linkTelefone('(19) 3232-1234'), 'tel:1932321234'));

import { lerHorarios, voluntariaParaLocal } from '../public/scripts/features/rede-apoio/voluntarias.js';

test('lê horários em lista, JSON e texto', () => {
  assert.deepEqual(lerHorarios(['18:00']), ['18:00']);
  assert.deepEqual(lerHorarios('["18:00","19:00"]'), ['18:00', '19:00']);
  assert.deepEqual(lerHorarios('18:00, 19:00'), ['18:00', '19:00']);
  assert.deepEqual(lerHorarios(null), []);
});

test('voluntária sem coordenadas vira local sem posição', () => {
  const local = voluntariaParaLocal({ id_rede_apoio: 4, nome: 'Ana', distancia: 'Rua X' });
  assert.equal(local.tipo, 'voluntaria');
  assert.equal(local.lat, undefined);
});
