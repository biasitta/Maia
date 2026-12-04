import test from 'node:test';
import assert from 'node:assert/strict';
import { podeExecutar, bloquearEscritaContatoApoio, exigirPerfil } from '../middleware/permissoes.js';
import { PERFIS } from '../constants/perfis.js';

test('contato de apoio pode ler', () => {
  assert.equal(podeExecutar({ perfil: PERFIS.CONTATO_APOIO, metodo: 'GET' }), true);
});

test('contato de apoio não pode escrever', () => {
  for (const metodo of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    assert.equal(podeExecutar({ perfil: PERFIS.CONTATO_APOIO, metodo }), false);
  }
});

test('contato de apoio pode encerrar sessão', () => {
  assert.equal(
    podeExecutar({ perfil: PERFIS.CONTATO_APOIO, metodo: 'POST', caminho: '/logout' }),
    true
  );
});

test('contato de apoio pode usar o assistente', () => {
  assert.equal(
    podeExecutar({ perfil: PERFIS.CONTATO_APOIO, metodo: 'POST', caminho: '/dados/chatbot' }),
    true
  );
});

test('usuária escreve normalmente', () => {
  assert.equal(podeExecutar({ perfil: PERFIS.USUARIO, metodo: 'POST' }), true);
});

test('middleware responde 403 para escrita do contato', () => {
  const req = { session: { tipoUsuario: PERFIS.CONTATO_APOIO }, method: 'POST', path: '/perfil' };
  let status;
  const res = { status: (s) => ((status = s), { json: () => {} }) };
  bloquearEscritaContatoApoio(req, res, () => assert.fail('não deveria liberar'));
  assert.equal(status, 403);
});

function simularExigirPerfil(sessao) {
  const resposta = {};
  const res = { status: (codigo) => ((resposta.status = codigo), { json: (corpo) => (resposta.corpo = corpo) }) };
  exigirPerfil(PERFIS.PROFISSIONAL)({ session: sessao }, res, () => (resposta.liberou = true));
  return resposta;
}

test('exigirPerfil libera o perfil certo', () => {
  assert.equal(simularExigirPerfil({ tipoUsuario: PERFIS.PROFISSIONAL }).liberou, true);
});

test('exigirPerfil responde 401 quando não há sessão', () => {
  assert.equal(simularExigirPerfil({}).status, 401);
});

test('exigirPerfil responde 403 para perfil errado', () => {
  assert.equal(simularExigirPerfil({ tipoUsuario: PERFIS.USUARIO }).status, 403);
});
