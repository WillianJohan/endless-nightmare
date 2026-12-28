// O coelho e a Lebre Navalha, as formas de docs/esbocos/mundo/min.js, com as fichas de animação.
import { K, forma, dentro, oval, risco } from '../traco.js';
import { bicho } from './registro.js';

const R1 = '#6a4aa0'; const R2 = '#3f2a6c';
const MUTANTE = {
  lombo: (g) => {
    forma(g, [[-30, -10], [-74, -14], [-84, -52], [-52, -78], [-8, -66], [10, -20]], R2);
    for (const [x, y] of [[-76, -58], [-54, -80], [-28, -78]]) forma(g, [[x - 9, y + 12, 1], [x - 12, y - 24, 1], [x + 14, y + 6, 1]],
      '#d6304c');
  },
  pata: (g) => forma(g, [[-13, -14], [-14, 2], [18, 3], [12, -14]], R1),
  orelha0: (g) => forma(g, [[-20, -84], [-36, -160], [-22, -186, 1], [-8, -160], [6, -96]], R1),
  orelha1: (g) => forma(g, [[26, -98], [48, -150], [84, -158, 1], [76, -128], [90, -118, 1], [56, -84]], R1),
  corpo: (g) => dentro(g, [[-40, -56], [-30, -98], [14, -112], [58, -96], [70, -56], [50, -14], [6, -4], [-28, -18]], R1,
    () => forma(g, [[-60, -80], [-32, -70], [-18, -24], [20, 0], [-60, 10]], R2)),
  boca: (g) => {
    forma(g, [[-24, -52, 1], [16, -40], [62, -58, 1], [54, -20], [16, -6], [-14, -20]], '#1a0714');
    for (const [x, y, d] of [[-10, -47, 1], [10, -41, 1], [30, -43, 1], [48, -51, 1], [2, -12, -1], [24, -8, -1], [42, -18, -1]]) {
      forma(g, [[x - 8, y - d * 2, 1], [x + 1, y + d * 19, 1], [x + 9, y - d * 2, 1]], '#fff3d6');
    }
  },
  olhos: (g) => {
    oval(g, -2, -76, 15, 13, '#ffcf3d'); oval(g, 40, -78, 12, 12, '#ffcf3d');
    oval(g, 3, -75, 4, 9, K); oval(g, 44, -77, 3.6, 8, K);
    risco(g, [[-20, -94], [12, -84]], 5); risco(g, [[30, -86], [54, -98]], 5);
  }
};
const COELHO = {
  rabo: (g) => oval(g, -52, -26, 13, 12, '#fff'),
  corpo: (g) => dentro(g, [[-50, -4], [-54, -34], [-24, -54], [14, -46], [26, -6], [-10, 2]], '#f3e4d6',
    () => forma(g, [[-70, -40], [-40, -36], [-20, -12], [40, -6], [20, 14], [-70, 10]], '#b99aa0')),
  orelha0: (g) => forma(g, [[-4, -72], [-26, -112], [-16, -128], [0, -112], [14, -78]], '#f3e4d6'),
  orelha1: (g) => forma(g, [[20, -78], [26, -118], [42, -126], [46, -104], [34, -72]], '#b99aa0'),
  cabeca: (g) => {
    forma(g, [[-14, -50], [-8, -78], [22, -86], [48, -70], [48, -42], [22, -28], [-4, -34]], '#f3e4d6');
    oval(g, 14, -58, 5.5, 8, K); oval(g, 39, -58, 4.5, 8, K); oval(g, 16, -61, 1.8, 2.4, '#fff');
    forma(g, [[25, -48], [33, -48], [29, -43]], '#c75c62');
  }
};


bicho('coelho', false, {
  e: 0.56,
  alto: 70,
  anda: 'pulo',
  pecas: [
    { n: 'rabo', fn: COELHO.rabo, papel: 'rabo', pivo: [-48, -26] },
    { n: 'corpo', fn: COELHO.corpo, papel: 'corpo' },
    { n: 'orelha0', fn: COELHO.orelha0, papel: 'orelha', pivo: [2, -76] },
    { n: 'orelha1', fn: COELHO.orelha1, papel: 'orelha', pivo: [28, -78] },
    { n: 'cabeca', fn: COELHO.cabeca, papel: 'corpo' },
  ],
});
bicho('coelho', true, {
  e: 0.7,
  alto: 110,
  anda: 'pulo',
  pecas: [
    { n: 'lombo', fn: MUTANTE.lombo, papel: 'corpo' },
    ...[-60, -16, 26].map((x, i) => ({ n: `pata${i}`, fn: (g) => (g.translate(x, 0), MUTANTE.pata(g)), papel: 'perna', fase: i % 2 })),
    { n: 'orelha0', fn: MUTANTE.orelha0, papel: 'orelha', pivo: [-13, -84] },
    { n: 'orelha1', fn: MUTANTE.orelha1, papel: 'orelha', pivo: [40, -98] },
    { n: 'corpo', fn: MUTANTE.corpo, papel: 'corpo' },
    { n: 'boca', fn: MUTANTE.boca, papel: 'boca', pivo: [19, -30], solta: true },
    { n: 'olhos', fn: MUTANTE.olhos, papel: 'olhos', pivo: [20, -77], solta: true },
  ],
});
