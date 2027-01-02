// As partes comuns do boneco com cara de gente. Só o vampiro revelado ainda tem uma: todos os outros são de pano (./sorteado.js).
import { K, forma, dentro, oval, risco } from '../traco.js';
import { c } from '../cores.js';

export const CAB = [[-58, -40], [-56, -74], [-30, -96], [14, -100], [52, -82], [66, -48], [56, -14], [26, 4], [-22, 4], [-50, -10]];
const CORPO = [[-22, -72, 1], [-37, -28], [-34, -12], [0, -7], [36, -12], [35, -30], [24, -72, 1]];
export const pele = () => c('#e8c497');

export const olhos = (g, olho, cor = '#fffaf0', pupila = K) => {
  for (const [i, x] of [0, 40].entries()) {
    if (olho === 'piscar' || olho === 'sono') risco(g, [[x - 11, -50], [x, -45], [x + 11, -50]], 3.6);
    else {
      oval(g, x, -48, i ? 11 : 13, 15, K);
      oval(g, x, -48, i ? 8 : 10, 12, cor);
      oval(g, x + 3, -46, 5, olho === 'medo' ? 4 : 7, pupila);
    }
    if (olho === 'bravo') risco(g, [[x - 15, i ? -62 : -72], [x + 15, i ? -74 : -61]], 5.5);
  }
};
export const boca = (g, tipo) => {
  if (tipo === 'grito') forma(g, [[10, -16], [34, -18], [30, -2], [16, -2]], '#4a1226');
  else risco(g, tipo === 'riso' ? [[0, -16], [18, -7], [38, -17]] : [[2, -11], [20, -13], [38, -10]], 3.2);
};
const ROSTOS = { normal: ['normal', 'riso'], piscar: ['piscar', 'riso'], bravo: ['bravo', 'reta'], dor: ['medo', 'grito'],
  sono: ['sono', 'reta'], quieto: ['normal', 'reta'], grito: ['bravo', 'grito'] };

export function pecas({ roupa, sombra, cabeca, rosto }) {
  const vestir = (g) => dentro(g, CORPO, c(roupa), () => forma(g, [[-50, -80], [-16, -76], [-14, -30], [8, 0], [-50, 4]], c(sombra)));
  const p = {
    pe: (g) => forma(g, [[-9, -22, 1], [-10, -2], [0, 3], [13, -1], [9, -22, 1]], c('#5a4038')),
    corpo: vestir,
    costas: (g) => {
      vestir(g);
      risco(g, [[0, -66], [-3, -40], [2, -12]], 2.2, K);
    },
    manga: (g) => risco(g, [[0, 0], [1, 14], [0, 28]], 8, c(sombra)),
    mao: (g) => oval(g, 0, 0, 9.5, 9.5, pele()),
    cabeca: (g) => cabeca(g, false),
    nuca: (g) => cabeca(g, true),
  };
  for (const [r, [o, b]] of Object.entries(ROSTOS)) p[`rosto_${r}`] = (g) => rosto(g, o, b);
  return p;
}
