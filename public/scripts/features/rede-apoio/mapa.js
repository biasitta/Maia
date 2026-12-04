import { TIPOS_LOCAL } from './tipos.js';
import { linkRota, linkTelefone } from './locais.js';

const ZOOM_PADRAO = 13;
const ZOOM_FOCO = 16;
const ATRIBUICAO = '&copy; contribuidores do <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

const isLeafletCarregado = () => typeof window.L !== 'undefined';

function criarIcone(tipo) {
  return window.L.divIcon({
    className: '',
    html: `<span class="marcador marcador--${tipo}" aria-hidden="true">${TIPOS_LOCAL[tipo].sigla}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -16]
  });
}

function criarPopup(local) {
  const caixa = document.createElement('div');
  caixa.className = 'stack';
  caixa.innerHTML = '<strong></strong><br><span data-tipo></span><br><span data-endereco></span>';
  caixa.querySelector('strong').textContent = local.nome;
  caixa.querySelector('[data-tipo]').textContent = TIPOS_LOCAL[local.tipo].rotulo;
  caixa.querySelector('[data-endereco]').textContent = local.endereco || 'Endereço não informado';
  const rota = document.createElement('a');
  rota.href = linkRota(local);
  rota.target = '_blank';
  rota.rel = 'noopener noreferrer';
  rota.textContent = 'Como chegar';
  caixa.append(document.createElement('br'), rota);
  if (local.telefone) {
    const ligar = document.createElement('a');
    ligar.href = linkTelefone(local.telefone);
    ligar.textContent = ` Ligar ${local.telefone}`;
    caixa.append(ligar);
  }
  return caixa;
}

/**
 * Mapa interativo (Leaflet + OpenStreetMap). Se a biblioteca não carregar,
 * devolve null e a tela segue só com a lista de cartões.
 */
export function criarMapa(elemento, centro) {
  if (!isLeafletCarregado()) return null;
  const mapa = window.L.map(elemento).setView([centro.lat, centro.lon], ZOOM_PADRAO);
  window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: ATRIBUICAO, maxZoom: 19 }).addTo(mapa);
  const camada = window.L.layerGroup().addTo(mapa);
  const marcadores = new Map();
  let marcadorCentro = null;

  return {
    centralizar({ lat, lon }) {
      mapa.setView([lat, lon], ZOOM_PADRAO);
      if (marcadorCentro) marcadorCentro.remove();
      marcadorCentro = window.L.circleMarker([lat, lon], { radius: 9, weight: 3 }).addTo(mapa).bindPopup('Você está aqui');
    },
    desenhar(locais, aoSelecionar) {
      camada.clearLayers();
      marcadores.clear();
      locais.filter((l) => l.lat !== undefined).forEach((local) => {
        const marcador = window.L.marker([local.lat, local.lon], { icon: criarIcone(local.tipo), title: local.nome, alt: local.nome });
        marcador.bindPopup(criarPopup(local)).on('click', () => aoSelecionar(local.id)).addTo(camada);
        marcadores.set(local.id, marcador);
      });
    },
    focar(id) {
      const marcador = marcadores.get(id);
      if (!marcador) return;
      mapa.setView(marcador.getLatLng(), ZOOM_FOCO);
      marcador.openPopup();
    },
    redimensionar: () => mapa.invalidateSize()
  };
}
