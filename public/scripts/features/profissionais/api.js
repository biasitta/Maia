import { requisitar } from '../../services/http.js';

export const buscarProfissionais = () => requisitar('/dados/profissionais');
