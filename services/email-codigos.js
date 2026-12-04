import { transporter, EMAIL_SISTEMA, isEmailConfigurado } from '../config/email.js';

const ESTILO_CAIXA = `font-family: sans-serif; color: #3b2a25; border: 1px solid #eee; padding: 25px;
  border-radius: 12px; max-width: 500px; margin: 0 auto; background-color: #fdfdfd;`;
const ESTILO_CODIGO = 'font-size: 32px; font-weight: bold; letter-spacing: 5px; text-align: center;';

/** Escapa texto digitado por pessoas antes de colocá-lo no HTML do e-mail. */
const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/**
 * Envia um e-mail com código de 6 dígitos. Devolve false (sem lançar) se o envio falhar,
 * para a tela poder oferecer "reenviar".
 * @param {{ para: string, nome: string, codigo: number|string, assunto: string, titulo: string, instrucao: string }} dados
 */
export async function enviarEmailComCodigo({ para, nome, codigo, assunto, titulo, instrucao }) {
  try {
    await transporter.sendMail({
      from: `"Equipe Maia" <${EMAIL_SISTEMA}>`,
      to: para,
      subject: assunto,
      html: `
        <div style="${ESTILO_CAIXA}">
          <h2 style="color: #7f5539; margin-top: 0;">${escapar(titulo)}</h2>
          <p>Olá, <b>${escapar(nome)}</b>! ${escapar(instrucao)}</p>
          <p style="${ESTILO_CODIGO}">${escapar(codigo)}</p>
          <p style="font-size: 12px; color: #666;">Se você não solicitou este código, ignore este e-mail.</p>
        </div>`
    });
    return true;
  } catch (erro) {
    console.error('Falha ao enviar e-mail com código:', erro.message);
    if (!isEmailConfigurado) console.error('Configure EMAIL_USER e EMAIL_PASSWORD no .env.');
    return false;
  }
}
