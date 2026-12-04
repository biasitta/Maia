import { requisitar } from '../../services/http.js';

const BASE = '/dados/mural';

export const listarPosts = () => requisitar(BASE);

export const criarPost = (dados) => requisitar(BASE, { metodo: 'POST', corpo: dados });

export const curtirPost = (id) => requisitar(`${BASE}/${id}/curtir`, { metodo: 'POST' });

export const responderPost = (id, dados) => requisitar(`${BASE}/${id}/resposta`, { metodo: 'POST', corpo: dados });

export const buscarPerfil = () => requisitar('/cliente/me');
