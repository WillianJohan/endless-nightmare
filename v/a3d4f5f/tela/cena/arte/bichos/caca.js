// Raposa, lobo e corvo, de dia e do avesso (Raposa Espectral, Lobo Rasgado e Revoada).
import { pesponto, botao, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { AV, olhos, boca, espinhos, rasgo, bl, pol, ov, cordao, xis, risco, oval, forma, K } from './comum.js';

const pata = (n, x, y, w, h, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => bl(
    g,
    [[x - w / 2, -h, 1], [x - w * 0.4, y - 5], [x - w * 0.45, y, 1], [x + w * 0.75, y, 1], [x + w * 0.5, y - 7], [x + w / 2, -h, 1]],
    cor,
    0
  ),
});
const tronco = (g, c1, c2) =>
  dentroDe(g, [[-42, -30], [-40, -54], [-14, -62], [20, -60], [36, -46], [30, -26], [0, -20], [-28, -22]], c1, () =>
    forma(g, [[-60, -34], [-20, -34], [8, -26], [36, -34], [30, -6], [-50, -6]], c2),
  );
const rabao = (g, c1, ponta) => {
  bl(g, [[-34, -40], [-60, -34], [-86, -48], [-92, -80, 1], [-70, -68], [-48, -62], [-34, -54]], c1, 3.6);
  bl(g, [[-92, -80, 1], [-86, -52], [-70, -68]], ponta, 2.4);
};
const focinho = (g, c1, baixo) => {
  for (const x of [14, 46]) {
    bl(g, [[x - 14, -88], [x - 2, -122, 1], [x + 14, -90]], c1, 3.6);
    bl(g, [[x - 6, -92], [x - 1, -110, 1], [x + 6, -94]], '#43232c', 0);
  }
  dentroDe(g, [[2, -64], [6, -90], [28, -102], [52, -94], [62, -74], [82, -64, 1], [60, -52], [32, -46], [12, -52]], c1, () =>
    forma(g, [[12, -64], [34, -72], [56, -66], [90, -68], [60, -40], [14, -40]], baixo), 3.6);
  ov(g, 79, -65, 6, 5, '#3a2630', 1.6);
};

bicho('raposa', false, {
  alto: 124,
  pecas: [
    pata('p0', -28, 0, 11, 30, '#43232c', 1),
    pata('p1', 10, 0, 11, 30, '#43232c', 0),
    { n: 'rabo', papel: 'rabo', pivo: [-36, -44], fn: (g) => rabao(g, '#ee7a35', '#fbeed6') },
    { n: 'corpo', papel: 'corpo', fn: (g) => (tronco(g, '#ee7a35', '#b85a2a'), pesponto(g, [[-10, -60], [-14, -24]], '#f7e7c4', 10, 4)) },
    pata('p2', -18, 3, 12, 30, '#43232c', 0),
    pata('p3', 22, 3, 12, 30, '#43232c', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [20, -54],
      fn: (g) => {
        focinho(g, '#ee7a35', '#fbeed6');
        botao(g, 28, -80, 7, '#3b2d4c', '#5d4a72');
        ov(g, 52, -80, 4, 6, K, 0);
        risco(g, [[48, -58], [60, -55], [72, -60]], 2.6);
      },
    },
  ],
});
bicho('raposa', true, {
  alto: 130,
  pecas: [
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-36, -44],
      fn: (g) => {
        rabao(g, '#8a7ac8', '#cfe8ff');
        for (const [x, y] of [[-94, -96], [-104, -60], [-80, -100]]) bl(
          g,
          [[x, y + 9], [x - 5, y - 4], [x + 2, y - 14, 1], [x + 7, y]],
          '#9fe8ff',
          2
        );
      },
    },
    // sem patas: o corpo se desfaz em fiapos e flutua
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        tronco(g, '#8a7ac8', '#5a4a9a');
        for (const [x, h] of [[-30, 26], [-16, 16], [0, 28], [16, 14], [28, 22]]) bl(
          g,
          [[x - 8, -28, 1], [x + 8, -28, 1], [x + 3, -28 + h * 0.6], [x - 3, -28 + h, 1], [x - 2, -28 + h * 0.5]],
          '#8a7ac8',
          2.6
        );
        rasgo(g, -10, -44);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [20, -54],
      fn: (g) => {
        focinho(g, '#9a88d8', '#dcd4ff');
        ov(g, 28, -80, 10, 11, K, 0);
        ov(g, 52, -80, 8, 9, K, 0);
        ov(g, 29, -80, 4.6, 5.6, '#9fe8ff', 0);
        ov(g, 53, -80, 3.6, 4.6, '#9fe8ff', 0);
        pesponto(g, [[44, -55], [74, -61]], K, 7, 4);
      },
    },
  ],
});

const lobao = (g, c1, c2, peito) => {
  dentroDe(g, [[-56, -44], [-54, -72], [-24, -82], [18, -86], [46, -70], [42, -42], [8, -34], [-32, -34]], c1, () => {
    forma(g, [[-80, -48], [-30, -48], [6, -38], [44, -46], [30, -10], [-70, -10]], c2);
    forma(g, [[24, -78], [52, -68], [46, -38], [28, -44]], peito);
  });
};
const cabecaLobo = (g, c1, baixo) => {
  g.save();
  g.translate(16, -28);
  g.scale(1.14, 1.08);
  focinho(g, c1, baixo);
  g.restore();
};
bicho('lobo', false, {
  alto: 160,
  pecas: [
    pata('p0', -36, 0, 14, 44, '#5d6274', 1),
    pata('p1', 14, 0, 14, 44, '#5d6274', 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-50, -62],
      fn: (g) => bl(g, [[-48, -68], [-76, -66], [-92, -44], [-96, -24, 1], [-72, -36], [-48, -50]], '#8d93a4', 3.6)
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => (lobao(g, '#8d93a4', '#6a7084', '#d8d4dc'), pesponto(g, [[-14, -82], [-18, -36]], '#f7e7c4', 11, 5))
    },
    pata('p2', -24, 4, 15, 46, '#6a7084', 0),
    pata('p3', 30, 4, 15, 46, '#8d93a4', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -70],
      fn: (g) => {
        cabecaLobo(g, '#9aa0b0', '#e4e0e8');
        botao(g, 48, -116, 7.4, '#3b2d4c', '#5d4a72');
        ov(g, 76, -115, 4.6, 6, K, 0);
        risco(g, [[70, -90], [86, -87], [100, -94]], 3);
      },
    },
  ],
});
bicho('lobo', true, {
  e: 1.08,
  alto: 162,
  pecas: [
    pata('p0', -36, 0, 14, 46, AV.sombra, 1),
    pata('p1', 14, 0, 14, 46, AV.sombra, 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-50, -62],
      fn: (g) => bl(
        g,
        [[-48, -70], [-74, -76, 1], [-72, -60], [-98, -54, 1], [-82, -46], [-94, -26, 1], [-70, -40], [-48, -50]],
        AV.pele,
        3.6
      ),
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        lobao(g, AV.pele, AV.sombra, '#8a5ac0');
        espinhos(g, [[-40, -78, -0.6], [-22, -86, -0.3], [-2, -88]], 24);
        // o rasgo nas costelas, com o enchimento saindo
        bl(g, [[-28, -68], [8, -72], [14, -50], [-24, -46]], AV.goela, 3);
        for (const x of [-20, -9, 2]) risco(g, [[x, -68], [x + 3, -50]], 4, '#e9e4f4');
        for (const [x, y] of [[-26, -46], [-12, -40], [6, -46]]) ov(g, x, y, 7, 6, '#e9e4f4', 2);
      },
    },
    pata('p2', -24, 4, 15, 48, AV.pele, 0),
    pata('p3', 30, 4, 15, 48, AV.pele, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -70],
      fn: (g) => {
        cabecaLobo(g, '#7a58b0', '#8a68bc');
        olhos(g, 46, -117, 9, 28);
        boca(g, 76, -88, 44, 24);
      },
    },
  ],
});

const ave = (g, c1, c2, x = 0, y = 0, k = 1) => {
  g.save();
  g.translate(x, y);
  g.scale(k, k);
  bl(g, [[-26, -30], [-46, -22, 1], [-42, -40], [-22, -44]], c2, 3);
  dentroDe(
    g,
    [[-28, -32], [-18, -52], [6, -56], [22, -44], [18, -24], [-4, -18], [-20, -22]],
    c1,
    () => forma(g, [[-40, -32], [0, -30], [28, -36], [10, -4], [-30, -10]], c2),
    3.4
  );
  ov(g, 14, -58, 17, 16, c1, 3.4);
  bl(g, [[28, -62, 1], [48, -54, 1], [28, -50, 1]], '#e0a03c', 2.6);
  g.restore();
};
const asa = (g, cor) => bl(g, [[-4, -44], [14, -38], [-2, -26], [-30, -16, 1], [-24, -32], [-36, -34, 1], [-20, -42]], cor, 3.2);
const pes = (g) => {
  for (const x of [-10, 6]) {
    cordao(g, [[x, -22], [x, -3]], 3, '#e0a03c', 2.2);
    cordao(g, [[x - 5, 0], [x, -3], [x + 7, 0]], 2.6, '#e0a03c', 2);
  }
};
bicho('corvo', false, {
  alto: 76,
  anda: 'pulo',
  pecas: [
    { n: 'pes', papel: 'perna', fn: pes },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => (
        ave(g, '#46405a', '#2d2840'),
        botao(g, 17, -60, 6, '#e8b64c', '#f6d78a'),
        pesponto(g, [[-6, -52], [-2, -22]], '#c9b9d8', 9, 3.4)
      )
    },
    { n: 'asa', papel: 'asa', pivo: [-2, -42], fn: (g) => asa(g, '#3a3450') },
  ],
});
// a revoada: um bando de retalhos pretos que voa junto
const voadora = (n, x, y, k, fase) => [
  {
    n: `corpo${n}`,
    papel: 'voa',
    fase,
    pivo: [x, y - 36 * k],
    fn: (g) => (
      ave(g, AV.pele, AV.sombra, x, y, k),
      ov(g, x + 16 * k, y - 60 * k, 6.4 * k, 6.4 * k, AV.olho, 2.4),
      oval(g, x + 17 * k, y - 60 * k, 1.8 * k, 4 * k, K)
    )
  },
  { n: `asa${n}`, papel: 'asa', fase, pivo: [x - 2 * k, y - 42 * k], fn: (g) => (g.translate(x, y), g.scale(k, k), asa(g, '#8a5ac0')) },
];
bicho('corvo', true, {
  alto: 140,
  anda: 'voo',
  sombra: 1.4,
  pecas: [
    ...voadora(0, -44, -52, 0.85, 0), ...voadora(1, 34, -70, 0.75, 2), ...voadora(2, -4, -20, 1.05, 4), ...voadora(3, 46, -14, 0.65, 1),
    ...voadora(4, -46, -2, 0.6, 3)
  ],
});
