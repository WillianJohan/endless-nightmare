// Os ajudantes de desenho que os arquivos de ícones dividem. Cada desenho vive num quadro de 100 x 100.
import { K, dentro, forma, oval, risco } from '../traco.js';

export const PAU = '#8a5a43';
export const PAU2 = '#6d4544';
export const FERRO = '#c9d3d8';
export const FERRO2 = '#8fa0ac';
export const pau = (g, l, w = 5, c = PAU) => {
  risco(g, l, w + 2.4);
  risco(g, l, w, c);
};
// forma de dois tons: a base e um pedaço de sombra preso dentro dela
export const peca = (g, l, c, sombra, s) => dentro(g, l, c, () => sombra && forma(g, s, sombra));
export const linha = (g, l, w = 3, c = '#f4e2bd') => risco(g, l, w, c);
export const amarra = (g, x, y) => [-6, 1, 8].forEach((d) => linha(g, [[x - 10, y + d], [x + 10, y + d - 4]], 2.6, '#d9b45a'));
export const cabo = (g, alto = 12) => pau(g, [[50, 92], [49, 55], [50, alto]], 6.5);

export function lamina(g, c, c2, l = 11, ate = 8) {
  peca(g, [[50, ate, 1], [50 + l, ate + 16], [50 + l - 2, 62, 1], [50 - l + 2, 62, 1], [50 - l, ate + 16]], c, c2, [
    [50, 0, 1], [80, 0], [80, 70], [50, 70, 1],
  ]);
  pau(g, [[50, 66], [50, 90]], 6);
  forma(g, [[28, 60], [50, 66], [72, 60], [70, 70], [50, 74], [30, 70]], '#d9a441');
  oval(g, 50, 92, 7, 7, '#d9a441');
}
export const carne = (g, c, c2, osso) => {
  peca(g, [[16, 56], [26, 28], [56, 18], [84, 34], [84, 62], [56, 82], [28, 78]], c, c2,
    [[0, 62], [50, 66], [100, 44], [100, 100], [0, 100]]);
  linha(g, [[32, 46], [50, 34], [68, 42]], 4, osso);
  linha(g, [[38, 62], [58, 58]], 3.4, osso);
};
export const chama = (g, x, y, e) => {
  const p = (l, c) => forma(g, l.map(([a, b, q]) => [x + a * e, y + b * e, q]), c);
  p([[-18, 0], [-24, -22], [-8, -38], [-4, -58, 1], [8, -42], [12, -34], [20, -46, 1], [26, -20], [16, 2], [0, 6]], '#e5432d');
  p([[-11, 0], [-13, -18], [0, -32], [2, -42, 1], [11, -24], [15, -12], [9, 0], [0, 4]], '#ff9a2e');
  p([[-6, 0], [-6, -12], [2, -24, 1], [8, -10], [5, 1], [0, 3]], '#ffe58a');
};
export const pedras = (g, l, c = '#8d899a') => l.forEach(([x, y, r]) => {
  oval(g, x, y, r + 2, r * 0.75 + 2, K);
  oval(g, x, y, r, r * 0.75, '#666378');
  oval(g, x - 2, y - 2, r * 0.72, r * 0.48, c);
});
export const telhado = (g, l, c, c2) => peca(g, l, c, c2, [[50, 0], [100, 0], [100, 100], [66, 100]]);
export const colete = (g, c, c2) => {
  peca(g, [[28, 14, 1], [42, 22], [58, 22], [72, 14, 1], [86, 34, 1], [72, 42, 1], [76, 86], [50, 90], [24, 86], [28, 42, 1], [14, 34, 1]],
    c, c2, [[52, 0], [100, 0], [100, 100], [62, 100]]);
  linha(g, [[50, 26], [50, 86]], 2.4, K);
  for (const y of [40, 56, 72]) linha(g, [[42, y - 3], [58, y + 3]], 2.6);
};
