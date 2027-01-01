// paletas de dia e do avesso (de docs/esbocos/mundo/mundo.js)
import { N, R } from './traco.js';
export const LN = 2.4;
const AVESSO = {
  chao: '#2b2752', ch2: '#363067', ch3: '#211f45', terra: '#4a2647', te2: '#5c3155', tico: '#4b4288',
  folha: [['#17143a', '#2c2763', '#453d8c', '#6f62b8'], ['#0f1c3e', '#1d3a66', '#2f5c8e', '#5a93bd'],
    ['#2a0f2c', '#561b45', '#8b2a55', '#cf4c68']],
  linha: '#0c0818', tr: ['#2a1a38', '#432a52', '#5f3d6b'], pano: ['#5d3a7a', '#472a62', '#7a2d50', '#38487f'],
  pele: ['#8f7fae', '#6b5c8e'], pedra: ['#3b3562', '#574e86', '#7a70ab'], agua: ['#3a1238', '#5a1c4c', '#ff5a7a'], margem: '#6b3a5e'
};
const DIA = {
  chao: '#7c8c4e', ch2: '#94a05a', ch3: '#687c4a', terra: '#7a4c44', te2: '#935f4c', tico: '#5a6e3c',
  folha: [['#17332e', '#2b5c40', '#468a4a', '#82b455'], ['#152f38', '#24545a', '#37807a', '#73b49a'],
    ['#3a2420', '#74432a', '#b06f30', '#e0ab4c']],
  linha: '#13181c', tr: ['#412830', '#6b4238', '#956048'], pano: ['#b5453e', '#8a2f38', '#e3cda0', '#3f7a76'],
  pele: ['#ecd9ae', '#c9a97c'], pedra: ['#5d5862', '#8a8488', '#b5aea6'], agua: ['#1c4a5a', '#2f7480', '#d5efe2'], margem: '#c9b583'
};
export const C = () => (N ? AVESSO : DIA);
export const P3 = () => ['#f4ead0', '#f2b7c4', '#f5d26a'][Math.floor(R(0, 3))];

// Cor de dia -> a mesma coisa do avesso: tudo esfria para o roxo e escurece; o vermelho vira o carmim do avesso, o que
// brilha (amarelo claro) continua aceso e o verde vira azul-petróleo ou índigo. Desenho novo não precisa de duas paletas.
const guardadas = new Map();
export function av(hex) {
  let s = guardadas.get(hex);
  if (s) return s;
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const sat = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
  let h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  h *= 60;
  let nh = 252;
  let ns = 0.34;
  let nl = 0.14 + l * 0.42;
  if (sat > 0.45 && (h < 15 || h > 340)) [nh, ns, nl] = [346, 0.72, l * 0.85 + 0.08];
  else if (sat > 0.6 && h >= 35 && h < 62 && l > 0.55) [nh, ns, nl] = [h, 0.9, l * 0.96];
  else if (h >= 62 && h < 170 && sat > 0.18) nh = 226 - (h - 62) * 0.25;
  else if (h >= 15 && h < 62 && sat > 0.18) [nh, ns] = [292 + (h - 15) * 0.6, 0.3];
  else if (l > 0.75) [ns, nl] = [0.24, 0.3 + l * 0.34];
  const q = ns * Math.min(nl, 1 - nl);
  const canal = (k) => {
    const v = (k + nh / 30) % 12;
    return Math.round(255 * (nl - q * Math.max(-1, Math.min(v - 3, 9 - v, 1))));
  };
  s = `#${((canal(0) << 16) | (canal(8) << 8) | canal(4)).toString(16).padStart(6, '0')}`;
  guardadas.set(hex, s);
  return s;
}
export const c = (hex) => (N ? av(hex) : hex);
