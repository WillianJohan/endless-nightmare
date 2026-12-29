// O povo das vilas: gente comum, cada um com a sua cabeça e a sua cor, para uma praça cheia não ser o mesmo boneco repetido. São roupas
// do tipo `amigo` (dados/gente.js); qual cabe a cada morador sai da vila (nucleo/vilas/moradores.js).
import { K, forma, dentro, oval, risco } from '../traco.js';
import { c } from '../cores.js';
import { boneco } from './comum.js';
import { CAB, boca, olhos, pecas, pele } from './viajantes.js';

const cara = (bochecha = '#e98a6a') => (g, o, b) => {
  olhos(g, o);
  oval(g, -16, -24, 9, 6, c(bochecha));
  oval(g, 54, -26, 7, 5, c(bochecha));
  boca(g, b);
};
const cabelo = (g, cor) => dentro(g, CAB, pele(), () => forma(g, [[-70, -96], [-34, -84], [-40, -30], [-14, 4], [-70, 20]], c(cor)));
const nuca = (g, cor) => {
  dentro(g, CAB, c(cor), () => {});
  risco(g, [[0, -92], [-4, -50], [2, -4]], 2.4, K);
};

const ROUPAS = {
  // lenço amarrado embaixo do queixo
  lenco: {
    roupa: '#4f8a80', sombra: '#35645e', rosto: cara('#e27d6c'),
    cabeca(g, costas) {
      forma(g, [[-68, -28], [-66, -78], [-34, -108], [18, -112], [60, -90], [74, -48], [62, -4], [30, 14], [-28, 14], [-58, 2]], c('#b8455a'));
      if (costas) return risco(g, [[2, -108], [-4, -56], [2, 8]], 2.6, K);
      forma(g, [[-42, -42], [-34, -74], [6, -88], [48, -72], [60, -40], [48, -8], [18, 2], [-24, -4]], pele());
      for (const [x, y] of [[-50, -60], [-30, -92], [16, -101], [54, -78], [-52, -22]]) oval(g, x, y, 4, 4, c('#f2d9a8'), 0);
      forma(g, [[4, 4], [-14, 18], [-4, 26], [10, 14], [26, 26], [32, 14]], c('#b8455a'));
    },
  },
  // cabelo solto, sem nada na cabeça
  cabelo: {
    roupa: '#7a5a94', sombra: '#583f70', rosto: cara(),
    cabeca(g, costas) {
      if (costas) return nuca(g, '#7a4a2c');
      cabelo(g, '#7a4a2c');
      forma(g, [[-62, -34, 1], [-68, -84], [-34, -116], [16, -118], [60, -92], [68, -58, 1], [40, -74], [10, -92], [-20, -76], [-42, -44]], c('#7a4a2c'));
    },
  },
  // careca com barba
  barba: {
    roupa: '#8a4b3a', sombra: '#653228',
    rosto(g, o, b) {
      cara()(g, o, 'reta');
      forma(g, [[-30, -18], [2, -22], [20, -16], [40, -22], [62, -24], [54, 12], [24, 34], [-8, 22]], c('#c9c2b8'));
      if (b === 'grito') oval(g, 22, -6, 9, 7, '#4a1226');
      else risco(g, [[10, -4], [22, -1], [34, -6]], 3, K);
    },
    cabeca(g, costas) {
      if (costas) return nuca(g, '#e8c497');
      cabelo(g, '#c9c2b8');
      risco(g, [[-6, -88], [10, -92], [24, -88]], 3, c('#b98d68'));
    },
  },
  // gorro de lã com pompom
  gorro: {
    roupa: '#5b7a3c', sombra: '#41592a', rosto: cara(),
    cabeca(g, costas) {
      if (costas) nuca(g, '#d08a3c');
      else cabelo(g, '#d08a3c');
      forma(g, [[-60, -66, 1], [-56, -108], [-16, -134], [30, -128], [62, -96], [66, -62, 1], [2, -78]], c('#3f6f9e'));
      forma(g, [[-64, -58, 1], [-62, -78, 1], [2, -92], [68, -74, 1], [70, -54, 1], [4, -72]], c('#e9e2d2'));
      oval(g, 2, -136, 15, 14, c('#e9e2d2'));
    },
  },
  // coque alto e fita
  coque: {
    roupa: '#c98a3a', sombra: '#9a6428', rosto: cara('#e27d6c'),
    cabeca(g, costas) {
      oval(g, -8, -122, 24, 21, c('#3a2a34'));
      if (costas) nuca(g, '#3a2a34');
      else {
        cabelo(g, '#3a2a34');
        forma(g, [[-62, -40, 1], [-64, -86], [-28, -112], [22, -112], [60, -86], [66, -60, 1], [24, -84], [-20, -78], [-44, -50]], c('#3a2a34'));
      }
      risco(g, [[-28, -108], [-6, -104], [14, -110]], 6, c('#d8475a'));
    },
  },
  // pano na cabeça de quem trabalha no balcão
  balcao: {
    roupa: '#efe3cb', sombra: '#c9b594', rosto: cara(),
    cabeca(g, costas) {
      if (costas) nuca(g, '#5a3a28');
      else cabelo(g, '#5a3a28');
      forma(g, [[-60, -58, 1], [-54, -98], [-14, -116], [34, -110], [64, -80], [66, -58, 1], [4, -76]], c('#c8432f'));
      forma(g, [[-56, -70], [-88, -78], [-92, -58], [-72, -56], [-84, -40], [-62, -46]], c('#c8432f'));
      risco(g, [[-52, -72], [4, -88], [60, -70]], 3, c('#f2d9a8'));
    },
  },
};
for (const [nome, r] of Object.entries(ROUPAS)) boneco(`morador_${nome}`, pecas(r), { olho: [40, -48] });
