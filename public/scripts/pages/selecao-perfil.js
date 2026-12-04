import { PERFIS, ROTA_LOGIN_POR_PERFIL } from '../constants/perfis.js';
import { icone } from '../ui/icones.js';
import { montarRodape } from '../ui/rodape.js';
import { iniciarTema } from '../services/tema.js';

function criarCardPerfil(perfil) {
  const item = document.createElement('li');
  item.innerHTML = `
    <a class="card perfil-card" href="${ROTA_LOGIN_POR_PERFIL[perfil.id]}">
      ${icone(perfil.icone)}
      <h2>${perfil.nome}</h2>
      <p class="texto-suave">${perfil.descricao}</p>
      <span class="btn btn--secundario">Entrar ${icone('arrow')}</span>
    </a>`;
  return item;
}

iniciarTema();
document.getElementById('lista-perfis').append(...Object.values(PERFIS).map(criarCardPerfil));
montarRodape();
