// O desenho do especial de cada estilo de arma, para o botão e a barra: a arma e o que ela solta.
import { K, forma, oval, risco } from '../traco.js';
import { FERRO, FERRO2, cabo, linha, pau, peca } from './comum.js';

const LUZ = '#ffd36b';
const lua = (g, x, l, c) => {
  for (const [w, cor] of [[l + 6, K], [l, c]]) risco(g, [[x, 14], [x + 20, 32], [x + 24, 52], [x + 16, 74], [x - 2, 88]], w, cor);
};
const seta = (g, a, c = LUZ) => {
  g.save();
  g.translate(16, 50);
  g.rotate(a);
  pau(g, [[0, 0], [58, 0]], 5, '#c9a97c');
  forma(g, [[54, -11, 1], [76, 0, 1], [54, 11, 1]], c);
  g.restore();
};
const punho = (g, x, y, e, c = '#ecc68b', c2 = '#c08c5c') =>
  peca(g, [[-24, -18], [0, -24], [22, -16], [26, 4], [18, 22], [-14, 24], [-26, 8]].map(([a, b]) => [x + a * e, y + b * e]), c, c2,
    [[-30, 6], [30, 6], [30, 30], [-30, 30]].map(([a, b]) => [x + a * e, y + b * e]));

export const GOLPES = {
  especial_espada(g) {
    peca(g, [[44, 10, 1], [54, 24], [40, 66, 1], [28, 62, 1], [34, 24]], FERRO, FERRO2, [[44, 10], [60, 20], [42, 70]]);
    pau(g, [[22, 60], [46, 70]], 6, '#d9a441');
    pau(g, [[32, 68], [26, 88]], 7);
    lua(g, 58, 9, LUZ);
  },
  especial_adaga(g) {
    for (const [x, c] of [[8, '#c9a97c'], [20, '#f4e2bd']]) pau(g, [[x, 76], [x + 34, 42]], 5, c);
    peca(g, [[90, 10, 1], [80, 42], [60, 56, 1], [46, 42, 1], [60, 20]], FERRO, FERRO2, [[90, 10], [84, 44], [54, 52]]);
    pau(g, [[42, 36], [66, 60]], 6, '#d9a441');
    pau(g, [[50, 52], [34, 68]], 8);
  },
  especial_machado(g) {
    pau(g, [[56, 8], [46, 62]], 7);
    peca(g, [[54, 10, 1], [86, 8], [92, 34], [78, 48], [50, 36, 1]], FERRO, FERRO2, [[70, 40], [100, 10], [100, 60], [60, 60]]);
    for (const l of [[[48, 66], [30, 72], [24, 84], [6, 90]], [[48, 66], [54, 80], [48, 94]], [[48, 66], [68, 70], [76, 84], [94, 88]]]) {
      risco(g, l, 10, K);
      risco(g, l, 5, LUZ);
    }
  },
  especial_lanca(g) {
    for (const y of [30, 70]) pau(g, [[8, y], [38, y]], 5, '#f4e2bd');
    pau(g, [[6, 50], [66, 50]], 7);
    peca(g, [[62, 34, 1], [96, 50, 1], [62, 66, 1], [70, 50, 1]], FERRO, FERRO2, [[60, 50], [100, 50], [60, 70]]);
  },
  especial_manopla(g) {
    punho(g, 28, 32, 0.7, '#c9a97c', '#8a6f5a');
    punho(g, 38, 74, 0.7, '#c9a97c', '#8a6f5a');
    punho(g, 66, 50, 1.05, FERRO, FERRO2);
    for (const y of [40, 52]) linha(g, [[74, y], [88, y]], 3, K);
  },
  especial_foice(g) {
    pau(g, [[30, 90], [46, 36]], 7);
    peca(g, [[42, 34, 1], [56, 12], [82, 14], [94, 40, 1], [74, 30], [54, 40, 1]], FERRO, FERRO2, [[50, 40], [90, 26], [100, 50]]);
    risco(g, [[88, 58], [76, 82], [52, 92]], 10, K);
    risco(g, [[88, 58], [76, 82], [52, 92]], 5, LUZ);
    forma(g, [[56, 78, 1], [38, 92, 1], [58, 100, 1]], LUZ);
  },
  especial_bumerangue(g) {
    peca(g, [[26, 34, 1], [50, 26], [72, 36, 1], [68, 50, 1], [52, 44], [44, 72, 1], [30, 70, 1]], '#c98f56', '#8a5a43', [[30, 50], [60, 44], [60, 90], [30, 90]]);
    for (const l of [[[14, 60], [8, 36], [24, 14], [48, 8]], [[86, 40], [92, 64], [76, 86], [52, 92]]]) {
      risco(g, l, 9, K);
      risco(g, l, 4.5, LUZ);
    }
  },
  especial_arco(g) {
    seta(g, -0.55);
    seta(g, 0.55);
    seta(g, 0);
  },
  especial_mao(g) {
    for (let i = 0; i < 5; i++) {
      const a = -1 + i * 0.5;
      pau(g, [[58 + Math.cos(a) * 26, 50 + Math.sin(a) * 30], [58 + Math.cos(a) * 38, 50 + Math.sin(a) * 44]], 6, LUZ);
    }
    punho(g, 42, 50, 1.25);
    for (const y of [40, 52]) linha(g, [[52, y], [68, y]], 3, K);
    oval(g, 28, 62, 7, 5, '#c08c5c');
  },
};
