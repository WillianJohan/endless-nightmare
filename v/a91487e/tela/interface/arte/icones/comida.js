// Ícones da comida do gerador 2 e dos pratos do caldeirão e do varal.
import { K, forma, oval, risco } from '../traco.js';
import { PAU, PAU2, linha, pau, peca } from './comum.js';

const vapor = (g, x, y) => risco(g, [[x, y], [x - 5, y - 8], [x + 3, y - 15], [x - 1, y - 23]], 3.2, '#f4f0ff');
// cumbuca vista um pouco de cima, com o caldo e o que boia nele
const tigela = (g, c, c2, caldo, dentro) => {
  peca(g, [[8, 50, 1], [92, 50, 1], [82, 78], [64, 90], [36, 90], [18, 78]], c, c2, [[62, 40], [100, 40], [100, 100], [56, 100]]);
  oval(g, 50, 50, 43, 15, K);
  oval(g, 50, 50, 39, 11.5, caldo);
  dentro();
  linha(g, [[20, 68], [34, 80]], 3.4, '#f4e2bd');
  vapor(g, 36, 34);
  vapor(g, 62, 30);
};
const moranga = (g, x, y, e) => {
  const p = (dx, a, b, c) => {
    oval(g, x + dx * e, y, (a + 2.4) * e, (b + 2.4) * e, K);
    oval(g, x + dx * e, y, a * e, b * e, c);
  };
  p(-20, 18, 27, '#c9601e');
  p(20, 18, 27, '#c9601e');
  p(0, 21, 30, '#f08a2e');
  linha(g, [[x - 8 * e, y - 16 * e], [x - 10 * e, y + 6 * e]], 4 * e, '#ffc070');
  pau(g, [[x, y - 26 * e], [x + 3 * e, y - 38 * e], [x + 11 * e, y - 42 * e]], 7 * e, '#6d8a45');
};

export const COMIDAS = {
  enlatado(g) {
    peca(g, [[22, 24, 1], [78, 24, 1], [78, 82], [50, 92], [22, 82]], '#aab6be', '#77858f', [[60, 0], [100, 0], [100, 100], [60, 100]]);
    peca(g, [[22, 40, 1], [50, 46], [78, 40, 1], [78, 70, 1], [50, 76], [22, 70, 1]], '#b5453e', '#8a2f38', [
      [60, 30], [100, 30], [100, 90], [60, 90],
    ]);
    oval(g, 50, 61, 10, 9, '#f4e2bd');
    oval(g, 50, 61, 4, 4, '#6d9a4a');
    oval(g, 50, 24, 29, 10, K);
    oval(g, 50, 24, 26, 7.5, '#dfe8ee');
    linha(g, [[42, 24], [58, 23]], 2.4, K);
  },
  abobora: (g) => moranga(g, 50, 60, 1.05),
  ensopado(g) {
    tigela(g, '#a9754c', PAU2, '#a5502e', () => {
      for (const [x, y] of [[34, 48], [62, 52]]) forma(g, [[x - 10, y, 1], [x - 4, y - 8, 1], [x + 9, y - 5], [x + 6, y + 5]], '#6e3a22');
      oval(g, 50, 45, 6, 4, '#f0a02e');
      oval(g, 74, 47, 5, 3.5, '#e0453f');
    });
    pau(g, [[70, 46], [90, 18]], 5, PAU);
  },
  sopaCogumelo(g) {
    tigela(g, '#3f8a80', '#2c655e', '#e8cfa0', () => {
      for (const [x, y] of [[34, 48], [64, 50]]) {
        forma(g, [[x - 11, y + 2, 1], [x - 6, y - 8], [x + 4, y - 9], [x + 11, y + 2, 1]], '#d9443a');
        oval(g, x - 2, y - 4, 2.4, 2, '#f4e2bd');
        oval(g, x + 1, y + 5, 5, 3, '#f1dcb8');
      }
      oval(g, 50, 54, 4, 2.4, '#6d9a4a');
    });
  },
  tortaAbobora(g) {
    peca(g, [[8, 52, 1], [92, 52, 1], [80, 82], [50, 90], [20, 82]], '#c9844a', '#96562e', [[60, 40], [100, 40], [100, 100], [60, 100]]);
    oval(g, 50, 50, 43, 21, K);
    oval(g, 50, 50, 39.5, 18, '#e0a85e');
    oval(g, 50, 49, 31, 13, '#e8761e');
    for (let x = 14; x <= 86; x += 12) linha(g, [[x, 56 + Math.sin(x / 26) * 9], [x + 3, 66 + Math.sin(x / 26) * 9]], 3, '#96562e');
    moranga(g, 50, 40, 0.3);
  },
  doceMel(g) {
    peca(g, [[14, 48, 1], [50, 30, 1], [86, 46, 1], [52, 66, 1]], '#ffc14a');
    peca(g, [[14, 48, 1], [52, 66, 1], [52, 90, 1], [16, 72, 1]], '#e8952a');
    peca(g, [[52, 66, 1], [86, 46, 1], [84, 70, 1], [52, 90, 1]], '#b86a1c');
    forma(g, [[30, 42], [50, 33], [72, 42], [68, 52], [62, 48], [58, 62], [50, 50], [38, 52]], '#ffe08a');
    oval(g, 46, 40, 6, 4, '#fff6cf');
    for (const [x, y] of [[26, 66], [70, 66]]) oval(g, x, y, 3.4, 3.4, '#ffe08a');
  },
  carneSeca(g) {
    pau(g, [[8, 18], [92, 14]], 6, PAU);
    for (const [x, c] of [[24, '#8d3a30'], [52, '#a84a34'], [78, '#8d3a30']]) {
      linha(g, [[x, 16], [x, 30]], 2.4, K);
      peca(g, [[x - 11, 30, 1], [x + 9, 28, 1], [x + 6, 52], [x + 12, 76], [x, 90, 1], [x - 10, 72], [x - 6, 50]], c, '#5e2620', [
        [x + 1, 0], [x + 40, 0], [x + 40, 100], [x + 1, 100],
      ]);
      linha(g, [[x - 4, 40], [x - 1, 56], [x - 3, 70]], 2.6, '#e6a184');
    }
  },
};
