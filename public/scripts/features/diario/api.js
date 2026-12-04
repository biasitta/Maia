import { requisitar } from '../../services/http.js';

export const listarRegistros = () => requisitar('/diario');

export const salvarRegistro = ({ emocao, texto }) => requisitar('/diario', { metodo: 'POST', corpo: { emocao, texto } });
