/** Ícones SVG (traço, estilo Lucide). Nunca use emojis na interface. */
const CAMINHOS = {
  heart: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z"/>',
  stethoscope: '<path d="M11 2v2M5 2v2M5 3H4a2 2 0 0 0-2 2v4a6 6 0 0 0 12 0V5a2 2 0 0 0-2-2h-1"/><path d="M8 15a6 6 0 0 0 12 0v-3"/><circle cx="20" cy="10" r="2"/>',
  'hand-heart': '<path d="M11 14h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 16"/><path d="m7 20 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.8-2.8l-4.2 3.9"/><path d="m2 15 6 6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  'eye-off': '<path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 8 10 8a17 17 0 0 1-3.2 4.2M6.6 6.6A16 16 0 0 0 2 12s3.5 8 10 8a9.7 9.7 0 0 0 5.4-1.6"/><path d="m2 2 20 20"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  loader: '<path d="M21 12a9 9 0 1 1-6.2-8.6"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  contrast: '<circle cx="12" cy="12" r="10"/><path d="M12 2v20"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'home': '<path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  'calendar': '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  'book': '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V22h16"/>',
  'message': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'user': '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  'video': '<path d="m22 8-6 4 6 4z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
  'map-pin': '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  'bot': '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 8V4M8 14h.01M16 14h.01"/>',
  'log-out': '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  'menu': '<path d="M4 6h16M4 12h16M4 18h16"/>',
  'x': '<path d="M18 6 6 18M6 6l12 12"/>',
  'send': '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  'pencil': '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  'shield': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  'star': '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3 1.2-6.8-5-4.9 6.9-1z"/>',
  'monitor-up': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M12 13V7M9 10l3-3 3 3"/>',
  'monitor-x': '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4M9.5 7.5l5 5M14.5 7.5l-5 5"/>',
  'ambulance': '<rect x="2" y="6" width="14" height="11" rx="2"/><path d="M16 10h3l3 3v4h-6M8 9v5M5.5 11.5h5"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
  'phone': '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/>',
  'humor-animada': '<circle cx="12" cy="12" r="10"/><path d="M7.5 7.5q1.5-1 3 0M13.5 7.5q1.5-1 3 0M8 13h8a4 4 0 0 1-8 0zM9 10h.01M15 10h.01"/>',
  'humor-grata': '<circle cx="12" cy="12" r="10"/><path d="M7.5 10.5q1.5-2 3 0M13.5 10.5q1.5-2 3 0M8.5 14.5s1.5 2 3.5 2 3.5-2 3.5-2"/>',
  'humor-sozinha': '<circle cx="12" cy="12" r="10"/><path d="M9 10h.01M15 10h.01M9 16h6M8 12.5v2"/>',
  'humor-irritada': '<circle cx="12" cy="12" r="10"/><path d="M7 7.5l3.5 2M17 7.5l-3.5 2M9 11h.01M15 11h.01M8.5 16.5s1.5-1.5 3.5-1.5 3.5 1.5 3.5 1.5"/>',
  'humor-sobrecarregada': '<circle cx="12" cy="12" r="10"/><path d="M7.5 8l3 3m0-3l-3 3M13.5 8l3 3m0-3l-3 3M8 16q2-2 4 0t4 0"/>',
  'humor-assustada': '<circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.6"/><circle cx="15" cy="10" r="1.6"/><ellipse cx="12" cy="16" rx="2" ry="2.6"/>',
  'mic': '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 19v3"/>',
  'mic-off': '<path d="m2 2 20 20M9 9v2a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.7M19 10a7 7 0 0 1-.9 3.4M5 10a7 7 0 0 0 11 5.7M12 19v3"/>',
  'video-off': '<path d="m2 2 20 20M10.7 6H14a2 2 0 0 1 2 2v3.3l6 4.7V8l-6 4M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2"/>',
  'phone-off': '<path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.9-1.9a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1l-1.2 1.2"/><path d="m2 2 20 20"/>',
  'signal': '<path d="M2 20h.01M7 20v-4M12 20v-8M17 20V8M22 20V4"/>',
  'humor-tranquila': '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
  'humor-cansada': '<circle cx="12" cy="12" r="10"/><path d="M7.5 10h3M13.5 10h3M9 15.5h6"/>',
  'humor-ansiosa': '<circle cx="12" cy="12" r="10"/><path d="M7.5 8.5 10 9M16.5 8.5 14 9M8 15.5q2-2 4 0t4 0M9 11h.01M15 11h.01"/>',
  'humor-triste': '<circle cx="12" cy="12" r="10"/><path d="M8 16s1.5-2 4-2 4 2 4 2M9 9h.01M15 9h.01"/>',
  'humor-feliz': '<circle cx="12" cy="12" r="10"/><path d="M8 13h8a4 4 0 0 1-8 0zM9 9h.01M15 9h.01"/>'
};

/** Retorna o markup de um ícone decorativo (aria-hidden). */
export function icone(nome, classe = '') {
  const caminho = CAMINHOS[nome];
  if (!caminho) return '';
  return `<svg class="icone ${classe}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${caminho}</svg>`;
}
