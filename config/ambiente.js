import dotenv from 'dotenv';

dotenv.config();

const VARIAVEIS_BANCO_SEPARADAS = ['DB_HOST', 'DB_USER', 'DB_PASSWORD', 'DB_NAME'];
const PORTA_PADRAO = 3000;

function validarVariaveis() {
  if (process.env.DATABASE_URL) return;
  const ausentes = VARIAVEIS_BANCO_SEPARADAS.filter((nome) => !process.env[nome]);
  if (ausentes.length === 0) return;
  throw new Error(`Defina DATABASE_URL ou todas estas variáveis: ${ausentes.join(', ')}`);
}

validarVariaveis();

const isProducao = process.env.NODE_ENV === 'production';

if (isProducao && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET é obrigatório em produção.');
}

export const ambiente = Object.freeze({
  isProducao,
  porta: Number(process.env.PORT) || PORTA_PADRAO,
  sessionSecret: process.env.SESSION_SECRET || 'apenas-desenvolvimento',
  email: {
    usuario: process.env.EMAIL_USER || '',
    senha: (process.env.EMAIL_PASSWORD || '').replace(/\s+/g, '')
  },
  turn: {
    url: process.env.TURN_URL || '',
    usuario: process.env.TURN_USERNAME || '',
    credencial: process.env.TURN_CREDENTIAL || ''
  },
  googleClientId: process.env.GOOGLE_CLIENT_ID || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  banco: {
    url: process.env.DATABASE_URL,
    ssl: Boolean(process.env.DATABASE_URL) || process.env.DB_SSL === 'true',
    host: process.env.DB_HOST,
    usuario: process.env.DB_USER,
    senha: process.env.DB_PASSWORD,
    nome: process.env.DB_NAME
  }
});
