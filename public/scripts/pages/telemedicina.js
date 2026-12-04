import { toast } from '../ui/toast.js';
import { buscarConsultas } from '../features/telemedicina/api-telemedicina.js';
import { renderizarConsultas } from '../features/telemedicina/lista-consultas.js';
import { abrirSalaVideo } from '../features/telemedicina/sala-video.js';

/**
 * Carrega as consultas e liga o botão de entrar na sala.
 * Usado pela tela da usuária e pela aba Telemedicina do profissional.
 */
export async function iniciarTelemedicina(destino) {
  destino.innerHTML = '<li class="tm-cartao">Carregando consultas...</li>';
  const resposta = await buscarConsultas();
  if (!resposta.ok) {
    destino.innerHTML = '<li class="tm-cartao"></li>';
    destino.firstChild.textContent = resposta.erro;
    return;
  }
  const { papel, consultas } = resposta.dados;
  renderizarConsultas({
    destino,
    consultas,
    papel,
    aoEntrar: async (consulta) => {
      await abrirSalaVideo({ consulta, papel });
      toast.sucesso('Chamada encerrada.');
    }
  });
}
