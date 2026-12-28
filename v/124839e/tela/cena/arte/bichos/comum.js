// Partes que os mutantes repetem: dentes, olhos acesos, espinhos.
import { K, oval, risco, forma } from '../traco.js';
import { bl, pol, ov, cordao, xis } from '../traco.js';

export const AV = {
  pele: '#6a4aa0',
  sombra: '#3f2a6c',
  espinho: '#d6304c',
  dente: '#fff3d6',
  goela: '#1a0714',
  olho: '#ffcf3d',
  linha: '#ff4562'
};

export const olhos = (g, x, y, r = 11, abre = 26, brabo = true) => {
  for (const [dx, k] of [[0, 1], [abre, 0.82]]) {
    ov(g, x + dx, y, r * k, r * k, AV.olho, 3);
    oval(g, x + dx + 2, y + 1, r * 0.26 * k, r * 0.7 * k, K);
  }
  if (brabo) {
    risco(g, [[x - r * 1.3, y - r * 1.5], [x + r, y - r * 0.8]], 5);
    risco(g, [[x + abre - r * 0.8, y - r * 0.9], [x + abre + r, y - r * 1.7]], 5);
  }
};
export const boca = (g, x, y, larg, alto) => {
  forma(
    g,
    [
      [x - larg / 2, y - alto * 0.5, 1], [x, y - alto * 0.2], [x + larg / 2, y - alto * 0.7, 1], [x + larg * 0.38, y + alto * 0.3],
      [x, y + alto * 0.6], [x - larg * 0.36, y + alto * 0.2]
    ],
    AV.goela
  );
  const n = Math.max(3, Math.round(larg / 17));
  for (let i = 0; i < n; i++) {
    const px = x - larg * 0.38 + (i * larg * 0.76) / (n - 1);
    pol(g, [[px - 6, y - alto * 0.36], [px + 1, y + alto * 0.08], [px + 7, y - alto * 0.42]], AV.dente, 2);
    if (i && i < n - 1) pol(g, [[px - 5, y + alto * 0.44], [px + 1, y + alto * 0.06], [px + 7, y + alto * 0.4]], AV.dente, 2);
  }
};
export const espinhos = (g, l, h = 26) => {
  for (const [x, y, a = 0] of l) pol(g, [[x - 9, y + 9], [x + Math.sin(a) * h, y - Math.cos(a) * h], [x + 11, y + 7]], AV.espinho, 3);
};
export const rasgo = (g, x, y, k = 1) => {
  ov(g, x, y, 9 * k, 7 * k, AV.goela, 2.4);
  for (const [dx, dy] of [[-9, -6], [6, -9], [9, 5]]) ov(g, x + dx * k, y + dy * k, 4.4 * k, 4 * k, '#e9e4f4', 1.6);
};
export { bl, pol, ov, cordao, xis, risco, oval, forma, K };
