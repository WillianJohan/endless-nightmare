// Os três bonecos de quem se acha no caminho, feitos para se distinguir de longe pela silhueta e pela cor:
// amigo (chapéu de palha de aba larga, cachecol laranja), desconfiado (capuz caído cor de mato) e bandido (capuz pontudo e
// escuro, capa, pano no rosto e olhos frios).
import { K, forma, dentro, oval, risco } from '../traco.js';
import { c } from '../cores.js';
import { boneco } from './comum.js';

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

// ---- amigo: chapéu de palha, cachecol e bochecha corada
const amigo = pecas({
  roupa: '#d97a2e',
  sombra: '#a9502a',
  cabeca(g, costas) {
    dentro(g, CAB, pele(), () => forma(g, [[-70, -84], [-48, -70], [-42, -30], [-10, 4], [-70, 20]], c('#8a5a34')));
    // o cachecol e o chapéu
    forma(g, [[-48, -8], [-10, 6], [40, 0], [56, -14], [52, 14], [6, 22], [-44, 10]], c('#f0a532'));
    forma(g, [[-44, 6], [-70, 30], [-52, 36], [-32, 16]], c('#f0a532'));
    oval(g, 2, -84, 96, 20, c('#e8c66a'));
    forma(g, [[-48, -86, 1], [-40, -122], [-4, -136], [34, -126], [50, -86, 1]], c('#f2d481'));
    forma(g, [[-48, -92, 1], [50, -94, 1], [50, -82, 1], [-48, -80, 1]], c('#c8432f'));
    if (costas) risco(g, [[0, -76], [-3, -40], [2, -6]], 2.4, K);
  },
  rosto(g, o, b) {
    olhos(g, o);
    oval(g, -16, -24, 9, 6, c('#e98a6a'));
    oval(g, 54, -26, 7, 5, c('#e98a6a'));
    boca(g, b);
  },
});

// ---- desconfiado: capuz curto, sem cor que chame, sobrancelha baixa
const desconfiado = pecas({
  roupa: '#7d7a55',
  sombra: '#56573f',
  cabeca(g, costas) {
    forma(g, [[-72, -30], [-70, -78], [-38, -108], [16, -112], [62, -90], [78, -46], [64, -2], [30, 16], [-30, 16], [-62, 0]], c('#8f8a62'));
    if (costas) risco(g, [[4, -108], [-4, -60], [2, 8]], 2.6, K);
    else dentro(g, [[-44, -42], [-38, -72], [4, -86], [48, -72], [62, -40], [50, -8], [18, 4], [-24, -4]], pele(), () =>
      forma(g, [[-60, -90], [-20, -70], [-26, -20], [0, 10], [-60, 20]], c('#b08a66')));
  },
  rosto(g, o, b) {
    olhos(g, o);
    risco(g, [[-14, -66], [12, -63]], 4.5);
    risco(g, [[30, -63], [54, -67]], 4.5);
    boca(g, b === 'riso' ? 'reta' : b);
  },
});

// ---- bandido: capuz pontudo quase preto, pano cobrindo o rosto e olhos frios
const bandido = pecas({
  roupa: '#2b2638',
  sombra: '#171421',
  cabeca(g, costas) {
    forma(g, [[-76, -16], [-74, -78], [-46, -112], [-58, -152, 1], [-4, -122], [40, -110], [70, -80], [80, -36], [62, 6], [20, 18], [-44, 14]], c('#2f2a3e'));
    if (costas) {
      risco(g, [[-4, -118], [-6, -60], [2, 10]], 2.6, c('#6b6488'));
      return;
    }
    forma(g, [[-40, -40], [-30, -74], [6, -86], [50, -70], [62, -38], [46, -30], [-26, -30]], c('#0e0c16'));
    forma(g, [[-48, -30], [-8, -36], [30, -32], [68, -40], [52, -2], [22, 20], [-10, 4]], c('#7c2436'));
    risco(g, [[-20, -18], [20, -12], [52, -22]], 2.6, c('#4a1220'));
  },
  rosto(g, o) {
    for (const [i, x] of [0, 40].entries()) {
      // fendas claras e azuladas: é o que se vê dele primeiro
      if (o === 'piscar' || o === 'sono') risco(g, [[x - 10, -52], [x + 10, -52]], 3, '#8fe8ff');
      else forma(g, [[x - 13, i ? -52 : -60, 1], [x + 13, i ? -62 : -52, 1], [x + 7, -44], [x - 7, -44]], '#aef4ff');
    }
  },
});

boneco('viajante_amigo', amigo, { olho: [40, -48] });
boneco('viajante_desconfiado', desconfiado, { olho: [40, -48] });
boneco('viajante_bandido', { ...bandido, rabo: (g) => forma(g, [[-10, -64], [-44, -46], [-60, -6], [-42, -14], [-40, 2], [-14, -10]], c('#3a3350')) }, { olho: [40, -52] });
