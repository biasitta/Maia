/** Reações do diário. `cor`, `fundo` e `corAlta` alimentam o CSS (styles/humores.css). */
export const HUMORES = Object.freeze([
  { nome: 'Feliz', cor: '#946200', fundo: '#fff3c4', corAlta: '#ffe14d' },
  { nome: 'Animada', cor: '#b43a0a', fundo: '#ffe3d1', corAlta: '#ffb347' },
  { nome: 'Grata', cor: '#a31553', fundo: '#fde2ee', corAlta: '#ff8fc7' },
  { nome: 'Tranquila', cor: '#2b6f35', fundo: '#dff3e1', corAlta: '#7dff9b' },
  { nome: 'Cansada', cor: '#475569', fundo: '#e2e8f0', corAlta: '#b8c4d6' },
  { nome: 'Ansiosa', cor: '#5b21b6', fundo: '#ece3fb', corAlta: '#c4a3ff' },
  { nome: 'Triste', cor: '#1e40af', fundo: '#dbe7ff', corAlta: '#7fb0ff' },
  { nome: 'Sozinha', cor: '#0f6a62', fundo: '#d9f2ef', corAlta: '#5eead4' },
  { nome: 'Irritada', cor: '#a61b1b', fundo: '#fde0e0', corAlta: '#ff8a8a' },
  { nome: 'Sobrecarregada', cor: '#85370a', fundo: '#f6e4d3', corAlta: '#f0a868' },
  { nome: 'Assustada', cor: '#7a1783', fundo: '#f7dffa', corAlta: '#f0a0ff' }
]);

export const iconeDoHumor = (nome) => `humor-${String(nome).toLowerCase()}`;
