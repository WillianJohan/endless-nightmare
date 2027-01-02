// Os desenhos das magias de fogo, gelo e raio, para o botão, a barra e a roda.
import { forma, oval } from '../traco.js';
import { chama, peca, pau } from './comum.js';

export const MAGIAS = {
  // a bola de fogo com a cauda
  magiaBrasa(g) {
    for (const [l, c] of [[[[10, 12], [34, 40]], '#ff9a2e'], [[[34, 6], [48, 32]], '#e5432d'], [[[6, 38], [30, 54]], '#e5432d']]) pau(g, l, 6, c);
    peca(g, [[60, 30], [84, 42], [92, 66], [76, 88], [50, 90], [32, 74], [34, 48]], '#b5393c', '#7d2430', [[100, 50], [100, 100], [30, 100], [72, 78]]);
    chama(g, 60, 82, 0.95);
  },
  // um floco de neve costurado, com o miolo de vidro
  magiaGeada(g) {
    for (let i = 0; i < 6; i++) {
      g.save();
      g.translate(50, 50);
      g.rotate((i * Math.PI) / 3);
      pau(g, [[0, 0], [0, -40]], 6, '#bfe9ff');
      pau(g, [[-11, -36], [0, -24]], 4.5, '#e9f9ff');
      pau(g, [[11, -36], [0, -24]], 4.5, '#e9f9ff');
      g.restore();
    }
    peca(g, [[50, 34, 1], [64, 42, 1], [64, 58, 1], [50, 66, 1], [36, 58, 1], [36, 42, 1]], '#5aa9e6', '#3a78b8', [[50, 50], [80, 40], [80, 80], [40, 80]]);
  },
  // o risco quebrado que passa de um para outro
  magiaRaio(g) {
    peca(g, [[58, 4, 1], [20, 52, 1], [44, 52, 1], [30, 96, 1], [80, 38, 1], [54, 38, 1], [72, 4, 1]], '#ffd93b', '#e39a1c', [[70, 0], [100, 30], [30, 100], [52, 50]]);
    forma(g, [[56, 12, 1], [34, 46, 1], [46, 46, 1], [60, 12, 1]], '#fff6c2');
    for (const [x, y] of [[14, 22], [88, 74], [84, 14]]) oval(g, x, y, 4.5, 4.5, '#a99bff');
  },
};
