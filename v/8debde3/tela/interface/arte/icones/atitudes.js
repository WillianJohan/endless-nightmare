// Os desenhos da roda de atitudes e da fama.
import { K, forma, oval, risco } from '../traco.js';
import { linha, pau, peca } from './comum.js';

const PELE = '#ecc68b';
const PELE2 = '#c08c5c';
const rosto = (g, c = PELE) => {
  oval(g, 50, 52, 37, 36, K);
  oval(g, 50, 52, 33, 32, c);
};
export const ATITUDES = {
  // o que um morador gosta de fazer, e o que detesta: duas caras que se leem pequenas
  gosta(g) {
    rosto(g, '#ffd36b');
    for (const x of [36, 64]) oval(g, x, 43, 6, 8, K);
    forma(g, [[27, 57, 1], [73, 57, 1], [64, 74], [50, 80], [36, 74]], K);
    forma(g, [[37, 68], [50, 64], [63, 68], [57, 75], [43, 75]], '#dd3b45');
  },
  detesta(g) {
    rosto(g, '#e0604f');
    for (const l of [[[23, 32], [43, 42]], [[77, 32], [57, 42]]]) risco(g, l, 7, K);
    for (const x of [37, 63]) oval(g, x, 50, 6, 7, K);
    risco(g, [[31, 74], [41, 65], [50, 63], [59, 65], [69, 74]], 8, K);
  },
  // a mão aberta, com o vento do aceno dos dois lados
  acenar(g) {
    peca(g, [[36, 92], [28, 64], [20, 50], [29, 45], [38, 55], [37, 22], [46, 19], [50, 44], [54, 16], [63, 18], [63, 45], [70, 26], [78, 31], [74, 58], [66, 92]], PELE, PELE2,
      [[58, 44], [100, 20], [100, 100], [50, 100]]);
    for (const l of [[[14, 40], [8, 26], [14, 12]], [[86, 48], [94, 34], [90, 18]]]) pau(g, l, 5, '#ffd36b');
  },
  // as duas mãos juntas
  desculpa(g) {
    peca(g, [[48, 10], [34, 40], [28, 66], [18, 88], [38, 96], [50, 78]], PELE, PELE2, [[10, 70], [50, 60], [50, 100], [10, 100]]);
    peca(g, [[52, 10], [66, 40], [72, 66], [82, 88], [62, 96], [50, 78]], PELE2, '#9a6a45', [[60, 40], [100, 40], [100, 100], [60, 100]]);
    linha(g, [[50, 16], [50, 76]], 3, K);
  },
  // a cara de quem mostra a língua
  zombar(g) {
    rosto(g, '#ffd36b');
    risco(g, [[30, 40], [38, 46], [30, 51]], 5, K);
    risco(g, [[70, 40], [62, 46], [70, 51]], 5, K);
    risco(g, [[30, 62], [50, 69], [70, 62]], 5, K);
    forma(g, [[44, 67], [62, 66], [63, 82], [54, 90], [45, 82]], '#dd3b45');
  },
  // a mão que leva a bolsinha
  roubar(g) {
    peca(g, [[52, 34], [78, 34], [94, 62], [84, 88], [46, 88], [36, 62]], '#8a5a43', '#6d4544', [[66, 30], [100, 40], [100, 100], [60, 100]]);
    pau(g, [[50, 35], [80, 35]], 5, '#d9b45a');
    oval(g, 65, 64, 9, 9, '#ffd36b');
    peca(g, [[4, 22], [24, 14], [48, 20], [56, 32], [44, 36], [34, 32], [38, 46], [28, 50], [18, 38], [4, 40]], PELE, PELE2, [[0, 32], [60, 32], [60, 60], [0, 60]]);
  },
  // a testemunha: o olho aberto
  olho(g) {
    forma(g, [[4, 50, 1], [28, 24], [72, 24], [96, 50, 1], [72, 76], [28, 76]], K);
    forma(g, [[12, 50, 1], [32, 31], [68, 31], [88, 50, 1], [68, 69], [32, 69]], '#f4e2bd');
    oval(g, 50, 50, 17, 17, '#dd3b45');
    oval(g, 50, 50, 8, 8, K);
  },
};
