import test from 'node:test';
import assert from 'node:assert/strict';
import { montarConsulta, chaveDoCache } from '../services/overpass.js';

test('consulta pede cada categoria com o próprio limite', () => {
  const consulta = montarConsulta({ lat: -22.9, lon: -47.06 });
  assert.equal((consulta.match(/out center tags 30;/g) || []).length, 4);
  assert.match(consulta, /around:15000,-22.9,-47.06\)\["amenity"="hospital"\]/);
  assert.match(consulta, /social_facility/);
  assert.match(consulta, /^\[out:json\]\[timeout:25\];/);
});

test('buscas muito próximas compartilham o cache', () => {
  assert.equal(chaveDoCache({ lat: -22.90561, lon: -47.06082 }), chaveDoCache({ lat: -22.90558, lon: -47.06079 }));
  assert.notEqual(chaveDoCache({ lat: -22.9, lon: -47.06 }), chaveDoCache({ lat: -22.95, lon: -47.06 }));
});
