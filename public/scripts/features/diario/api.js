import { requisitar } from '../../services/http.js';

export const listarRegistros = () => requisitar('/diario');

export const salvarRegistro = ({ emocao, texto }) => requisitar('/diario', { metodo: 'POST', corpo: { emocao, texto } });

/** Só funciona para registros de hoje: o servidor recusa os demais. */
export const atualizarRegistro = ({ id, emocao, texto }) =>
  requisitar(`/diario/${id}`, { metodo: 'PUT', corpo: { emocao, texto } });
