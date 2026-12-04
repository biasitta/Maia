import nodemailer from 'nodemailer';
import { ambiente } from './ambiente.js';

export const EMAIL_SISTEMA = ambiente.email.usuario;
export const isEmailConfigurado = Boolean(ambiente.email.usuario && ambiente.email.senha);

if (!isEmailConfigurado) {
  console.warn('EMAIL_USER/EMAIL_PASSWORD não configurados: e-mails (código de verificação) não serão enviados.');
}

/** Único transporte de e-mail do sistema. Credenciais vêm do ambiente. */
export const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: { user: ambiente.email.usuario, pass: ambiente.email.senha }
});
