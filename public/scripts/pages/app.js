import { iniciarTema } from '../services/tema.js';
import { iniciarShell } from '../layout/app-shell.js';

iniciarTema();
iniciarShell();

if (document.body.dataset.pagina === 'perfil') {
  import('./perfil-extras.js').then(({ iniciarExtrasPerfil }) => iniciarExtrasPerfil());
}
