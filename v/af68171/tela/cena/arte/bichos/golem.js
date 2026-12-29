// O golem da natureza: pedregulhos, toras e musgo costurados num corpo só. Pesado e manso: olhos de botão, um broto na cabeça e um
// botão aceso no peito, que é o que se vê dele de longe à noite. `golemRachado` é o mesmo, quase caindo aos pedaços.
import { pesponto, botao, xis, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { bl, pol, ov, cordao, risco, oval, forma, K } from './comum.js';

const PEDRA = '#9a96a0';
const CLARA = '#bdb8bd';
const ESCURA = '#6c6878';
const PAU = '#8a5a3c';
const PAU2 = '#6a4230';
const MUSGO = '#7fa646';
const MUSGO2 = '#5b7d36';
const LINHA = '#d23a42';
const PONTO = '#f7e7c4';
const quinas = (l) => l.map(([x, y]) => [x, y, 1]);
const racha = (g, l) => {
  risco(g, l, 5, K);
  risco(g, l, 1.8, PONTO);
};
// tufo de musgo escorrendo de uma beira: pontos de cima e gotas de baixo
const musgo = (g, l, w = 2.6) => {
  bl(g, l, MUSGO, w);
  for (const [x, y] of l.filter((_, i) => i % 3 === 1)) oval(g, x, y + 4, 4, 2.6, MUSGO2);
};
const cogumelo = (g, x, y, k = 1) => {
  cordao(g, [[x, y], [x, y - 9 * k]], 5 * k, '#f3e6cf', 2);
  bl(g, [[x - 10 * k, y - 8 * k, 1], [x - 6 * k, y - 17 * k], [x + 6 * k, y - 17 * k], [x + 10 * k, y - 8 * k, 1]], '#d9503f', 2.2);
  oval(g, x - 2 * k, y - 13 * k, 2 * k, 1.8 * k, '#fff3d6');
};
const perna = (n, x, y, cor, fase) => ({
  n, papel: 'perna', fase, pivo: [x, -34],
  fn: (g) => {
    // o tornozelo de tora, e o pé que é uma pedra só
    cordao(g, [[x, -40], [x, -16]], 19, PAU2, 3);
    pol(g, [[x - 20, y - 19], [x - 23, y - 4], [x - 17, y], [x + 22, y], [x + 26, y - 8], [x + 18, y - 21]], cor, 3);
    pesponto(g, [[x - 9, y - 21], [x + 9, y - 22]], LINHA, 8, 4);
  },
});
const braco = (n, x, y, cor, fase) => ({
  n, papel: 'braco', fase, arma: n === 'b1', pivo: [x, -106],
  fn: (g) => {
    cordao(g, [[x, -104], [x + 8, -78], [x + 12, y - 22]], 20, n === 'b1' ? PAU : PAU2, 3);
    for (const q of [-90, -74]) risco(g, [[x - 3, q], [x + 9, q + 4]], 2.4, K);
    // o punho: um pedregulho maior que a cabeça de quem ele protege
    pol(g, [[x - 10, y - 26], [x - 15, y - 8], [x - 5, y + 8], [x + 22, y + 9], [x + 34, y - 5], [x + 28, y - 24], [x + 9, y - 31]], cor, 3);
    forma(g, quinas([[x - 5, y - 23], [x + 9, y - 28], [x + 25, y - 21], [x + 8, y - 17]]), CLARA);
    pesponto(g, [[x + 1, y - 27], [x + 20, y - 25]], LINHA, 8, 4);
    if (n === 'b1') bl(g, [[x - 15, -114], [x - 4, -124], [x + 14, -120], [x + 20, -106], [x + 12, -98], [x + 4, -102], [x - 4, -94], [x - 13, -100]], MUSGO, 2.8);
  },
});
const pecas = (ferido) => [
  braco('b0', 40, -34, ESCURA, 1),
  perna('p0', -22, -2, ESCURA, 1),
  perna('p1', 22, 0, PEDRA, 0),
  {
    n: 'corpo', papel: 'corpo',
    fn: (g) => {
      cogumelo(g, -40, -122, 1.1);
      cogumelo(g, -27, -130, 0.75);
      dentroDe(g, quinas([[-40, -32], [-56, -62], [-54, -102], [-32, -128], [20, -132], [50, -110], [56, -68], [40, -34], [2, -26]]), PEDRA, () => {
        forma(g, quinas([[-70, -108], [-30, -140], [30, -142], [60, -112], [8, -112], [-30, -104]]), CLARA);
        forma(g, quinas([[-70, -58], [-24, -50], [14, -42], [70, -60], [70, 0], [-70, 0]]), ESCURA);
        risco(g, [[-52, -78], [-34, -72], [-26, -56]], 2.6);
        risco(g, [[34, -104], [40, -90], [52, -86]], 2.6);
      });
      // a costela de toras amarrada na frente
      for (const [y, a, b] of [[-54, -24, 36], [-42, -18, 32]]) cordao(g, [[a, y], [b, y - 3]], 10, y < -50 ? PAU : PAU2, 2.6);
      for (const x of [-10, 20]) cordao(g, [[x, -62], [x + 3, -36]], 4, LINHA, 2);
      pesponto(g, [[-20, -122], [-26, -98], [-22, -68]], PONTO, 11, 6);
      musgo(g, [[-54, -104], [-46, -120], [-28, -131], [2, -136], [28, -132], [18, -122], [4, -126], [-6, -112], [-18, -122], [-30, -102], [-38, -114], [-46, -94]]);
      // o coração: um botão aceso
      if (!ferido) oval(g, 12, -84, 19, 19, '#4d4a58');
      botao(g, 12, -84, 13, '#ffcf5a', ferido ? '#d9973a' : '#ffe99a');
      if (ferido) {
        racha(g, [[-40, -112], [-30, -96], [-40, -82], [-28, -66]]);
        racha(g, [[44, -112], [32, -98], [40, -76], [30, -62]]);
        racha(g, [[12, -70], [4, -62], [12, -52]]);
        for (const [x, y] of [[-38, -84], [40, -78]]) ov(g, x, y, 8, 6.5, '#f6efe0', 2.2);
      }
    },
  },
  {
    n: 'cabeca', papel: 'cabeca', pivo: [20, -122],
    fn: (g) => {
      // o broto
      cordao(g, [[18, -166], [16, -184]], 4, MUSGO2, 2);
      bl(g, [[16, -182, 1], [2, -188], [-6, -200, 1], [10, -200], [18, -190]], MUSGO, 2.4);
      if (!ferido) bl(g, [[17, -183, 1], [28, -186], [38, -198, 1], [24, -201], [16, -192]], '#9cc25a', 2.4);
      dentroDe(g, quinas([[-10, -124], [-14, -146], [2, -166], [34, -168], [54, -150], [56, -128], [38, -116], [4, -114]]), PEDRA, () => {
        forma(g, quinas([[-20, -150], [0, -172], [40, -172], [60, -148], [24, -152]]), CLARA);
        forma(g, quinas([[-20, -126], [20, -122], [60, -130], [60, -100], [-20, -100]]), ESCURA);
      });
      musgo(g, [[-14, -148], [-6, -162], [6, -171], [24, -173], [40, -168], [30, -160], [20, -164], [10, -152], [0, -160], [-6, -140]]);
      // a testa que faz sombra nos olhos, e a boca reta de quem está de guarda
      risco(g, [[12, -152], [30, -148], [54, -151]], 5);
      if (ferido) {
        racha(g, [[36, -168], [30, -156], [38, -148]]);
        risco(g, [[20, -121], [34, -125], [48, -121]], 3.6);
      } else risco(g, [[20, -123], [34, -121], [48, -124]], 3.6);
    },
  },
  {
    n: 'olhos', papel: 'olhos', na: 'cabeca', solta: true, pivo: [32, -138],
    fn: (g) => {
      botao(g, 21, -138, 6.5, '#ffcf5a', '#ffe99a');
      if (ferido) xis(g, 45, -138, 5.5, PONTO, 3.2);
      else botao(g, 45, -138, 5.8, '#ffcf5a', '#ffe99a');
    },
  },
  braco('b1', -34, -30, PEDRA, 0),
];
bicho('golem', false, { e: 1.08, alto: 200, contorno: 7, peso: 1, passada: 7, pecas: pecas(false) });
bicho('golemRachado', false, { e: 1.08, alto: 200, contorno: 7, peso: 1, passada: 5, pecas: pecas(true) });
