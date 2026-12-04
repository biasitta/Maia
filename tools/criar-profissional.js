/**
 * Cadastra (ou redefine a senha de) um profissional pelo terminal.
 * Uso:
 *   node tools/criar-profissional.js --nome="Dra. Ana" --email=ana@clinica.com --senha=Senha123 \
 *        --registro="CRP 06/12345" --especialidade="Psicologia"
 *   node tools/criar-profissional.js --redefinir-senha --email=ana@clinica.com --senha=NovaSenha1
 * A senha é gravada com hash (bcrypt), nunca em texto puro.
 */
import pool from '../config/banco.js';
import { gerarHashSenha } from '../services/senhas.js';

const SENHA_TAMANHO_MINIMO = 8;
const PADROES = {
  atendimento: 'Online e presencial',
  disponibilidade: 'Segunda a sexta, 9h às 18h',
  tempo: '50 minutos',
  idiomas: 'Português',
  publico: 'Gestantes e puérperas',
  avaliacao: 5.0,
  experiencia: '1 ano',
  foto: 'default.png'
};

function lerArgumentos(argv) {
  return Object.fromEntries(
    argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
      const [chave, ...resto] = a.slice(2).split('=');
      return [chave, resto.length ? resto.join('=') : true];
    })
  );
}

function exigir(args, campos) {
  const faltando = campos.filter((c) => !args[c] || args[c] === true);
  if (faltando.length === 0) return;
  throw new Error(`Faltam os parâmetros: ${faltando.map((c) => `--${c}`).join(', ')}`);
}

async function redefinirSenha({ email, senha }) {
  const [resultado] = await pool.execute('UPDATE profissional SET senha = ? WHERE email = ?', [
    await gerarHashSenha(senha),
    email
  ]);
  if (resultado.affectedRows === 0) throw new Error('Nenhum profissional com esse e-mail.');
  console.warn(`Senha redefinida para ${email}.`);
}

async function criarProfissional(args) {
  const dados = { ...PADROES, ...args };
  await pool.execute(
    `INSERT INTO profissional
       (profissional_nome, registro, especialidade, sub, abordagem, atendimento, profissional_endereco,
        profissional_telefone, email, senha, disponibilidade, tempo, idiomas, publico, avaliacao,
        experiencia, ativo, foto)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
    [
      dados.nome, dados.registro, dados.especialidade, dados.sub || null, dados.abordagem || null,
      dados.atendimento, dados.endereco || null, dados.telefone || null, dados.email,
      await gerarHashSenha(dados.senha), dados.disponibilidade, dados.tempo, dados.idiomas,
      dados.publico, dados.avaliacao, dados.experiencia, dados.foto
    ]
  );
  console.warn(`Profissional cadastrado: ${dados.nome} (${dados.email}).`);
}

async function principal() {
  const args = lerArgumentos(process.argv);
  exigir(args, ['email', 'senha']);
  if (String(args.senha).length < SENHA_TAMANHO_MINIMO) {
    throw new Error(`A senha precisa ter ao menos ${SENHA_TAMANHO_MINIMO} caracteres.`);
  }
  if (args['redefinir-senha']) return redefinirSenha(args);
  exigir(args, ['nome', 'registro', 'especialidade']);
  return criarProfissional(args);
}

principal()
  .catch((erro) => {
    console.error(`Erro: ${erro.message}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end?.());
