import { requisitar } from '../../services/http.js';

export const buscarPerfil = () => requisitar('/cliente/me');

export const salvarPerfil = (dados) => requisitar('/cliente/perfil', { metodo: 'POST', corpo: dados });

export const removerContato = (idContato) => requisitar(`/cliente/contato/${idContato}`, { metodo: 'DELETE' });
