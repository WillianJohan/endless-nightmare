// Raposa, lobo e corvo, de dia e do avesso (Raposa Espectral, Lobo Rasgado e Revoada).
import { pesponto, botao, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { AV, olhos, boca, espinhos, rasgo, bl, pol, ov, cordao, xis, risco, oval, forma, K } from './comum.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas, goela, pontos } from './comum.js';

const { pano: P, sombra: S } = BREU;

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
  bl(g, [[-34, -40], [-62, -26], [-98, -40], [-112, -84, 1], [-84, -82], [-54, -68], [-34, -54]], c1, 3.6);
  bl(g, [[-112, -84, 1], [-103, -52], [-88, -66], [-84, -82]], ponta, 2.4);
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
  e: 0.84,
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

// O lobo não é uma raposa cinza: peito largo, cabeça grande e quadrada de bochecha arrepiada, orelha curta e o rabo caído.
const L1 = '#7b8298';
const L2 = '#565d74';
const FOCINHO = '#d3d0dc';
const toco = (n, x, h, cor, fase, garra) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => {
    bl(g, [[x - 9, -h, 1], [x - 10, -8], [x - 12, 0, 1], [x + 13, 0, 1], [x + 9, -9], [x + 9, -h, 1]], cor, 0);
    if (garra) for (const d of [-6, 2, 9]) pol(g, [[x + d - 4, 1], [x + d + 2, -8], [x + d + 5, 1]], BREU.dente, 1.6);
  },
});
const lobao = (g, c1, c2, peito) => {
  dentroDe(
    g,
    [[-58, -46], [-60, -68], [-36, -80], [-8, -84], [14, -104], [44, -100], [58, -74], [50, -40], [22, -30], [-6, -40], [-34, -36]],
    c1,
    () => {
      forma(g, [[-80, -52], [-30, -52], [6, -44], [50, -50], [40, -10], [-70, -10]], c2);
      forma(g, [[34, -86], [66, -76], [56, -30], [30, -34]], peito);
    },
  );
};
const juba = (g, cor) =>
  bl(g, [[-22, -78], [-26, -98, 1], [-8, -90], [-6, -114, 1], [10, -102], [18, -126, 1], [30, -108], [44, -120, 1], [48, -92], [58, -70, 1], [40, -66], [36, -48, 1],
    [22, -62], [8, -58, 1], [-2, -72]], cor, 3.4);
const cabecaLobo = (g, c1, baixo, dentro = '#43232c') => {
  for (const x of [34, 62]) {
    bl(g, [[x - 13, -106], [x - 4, -130, 1], [x + 12, -108]], c1, 3.6);
    bl(g, [[x - 6, -110], [x - 3, -121, 1], [x + 5, -110]], dentro, 0);
  }
  dentroDe(
    g,
    [[20, -84], [24, -108], [48, -118], [72, -108], [82, -94], [108, -92, 1], [114, -78], [106, -64, 1], [74, -58], [44, -58], [18, -66, 1], [26, -74]],
    c1,
    () => forma(g, [[20, -78], [56, -82], [84, -84], [120, -80], [100, -50], [16, -50]], baixo),
    3.6,
  );
  ov(g, 109, -88, 8, 6.4, '#241a2c', 1.8);
};
bicho('lobo', false, {
  alto: 160,
  pecas: [
    pata('p0', -36, 0, 14, 44, '#3f4456', 1),
    pata('p1', 14, 0, 14, 44, '#3f4456', 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-50, -62],
      fn: (g) => bl(g, [[-50, -70], [-72, -62], [-82, -38], [-80, -8, 1], [-64, -22], [-60, -14, 1], [-54, -40], [-48, -52]], '#4e5468', 3.6)
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => (lobao(g, '#6a7186', '#4e5468', '#b9b6c4'), juba(g, '#4e5468'), pesponto(g, [[-34, -80], [-36, -40]], '#f7e7c4', 11, 5))
    },
    pata('p2', -24, 4, 15, 46, '#4e5468', 0),
    pata('p3', 30, 4, 15, 46, '#6a7186', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -70],
      fn: (g) => {
        cabecaLobo(g, '#6a7186', '#b9b6c4');
        // olho amarelo de sobrancelha fechada, cicatriz e um canino de fora
        ov(g, 58, -97, 6.4, 6, '#f2c14a', 2.4);
        oval(g, 60, -97, 2, 4.4, K);
        risco(g, [[46, -108], [68, -102]], 4.6);
        pesponto(g, [[74, -106], [84, -86]], '#d8434e', 7, 3.4);
        risco(g, [[72, -70], [92, -67], [108, -74]], 3);
        pol(g, [[88, -69], [92, -57], [96, -69]], '#fff3d6', 2);
      },
    },
  ],
});
// ---- Lobo Rasgado: ombro alto e anca baixa, o flanco aberto com as costelas à mostra e a brasa lá dentro, a cabeça baixa de boca
// escancarada
bicho('lobo', true, {
  e: 1.12,
  alto: 152,
  contorno: 8,
  peso: 0.5,
  passada: 8,
  pecas: [
    toco('p0', -48, 34, S, 1),
    toco('p1', 18, 52, S, 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-56, -44],
      fn: (g) => pol(g, [[-52, -54], [-84, -66], [-74, -48], [-110, -46], [-84, -36], [-102, -18], [-70, -30], [-52, -36]], S, 0),
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-34, -76], [-50, -106], [-14, -92]], [[-10, -94], [-14, -130], [14, -102]], [[16, -102], [26, -136], [40, -100]]]) pol(g, l, S, 0);
        dentroDe(g, [[-62, -30], [-64, -52], [-40, -70], [-10, -96], [30, -104], [54, -84], [52, -52], [30, -36], [-10, -30], [-40, -26]], P, () =>
          forma(g, [[-90, -40], [-20, -36], [60, -44], [60, 0], [-90, 0]], S));
        bl(g, [[-36, -62], [-8, -76], [24, -68], [20, -48], [-8, -40], [-32, -46]], BREU.goela, 3);
        oval(g, -6, -58, 16, 10, BRASA);
        for (const x of [-22, -7, 8]) risco(g, [[x, -72], [x + 3, -42]], 4.6, BREU.dente);
        pontos(g, [[-40, -70], [-22, -80]], 5, 10);
        pontos(g, [[28, -76], [40, -62]], 5, 10);
      },
    },
    toco('p2', -34, 36, P, 0),
    toco('p3', 36, 54, P, 1, true),
    {
      n: 'orelha0',
      papel: 'orelha',
      na: 'cabeca',
      fase: 0,
      pivo: [44, -108],
      fn: (g) => pol(g, [[34, -104], [28, -142], [42, -124], [46, -134], [56, -114]], S, 0),
    },
    { n: 'orelha1', papel: 'orelha', na: 'cabeca', fase: 1, pivo: [72, -114], fn: (g) => bl(g, [[60, -112], [70, -152, 1], [86, -110]], P, 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [40, -76],
      fn: (g) => {
        goela(g, [[52, -72], [146, -84], [138, -50], [90, -38], [56, -50]], 78, -62, 20, 9);
        bl(g, [[28, -70], [28, -100], [52, -120], [84, -116], [106, -100], [140, -94, 1], [150, -80], [122, -74], [84, -70], [50, -60]], P, 0);
        presas(g, 72, -70, 146, -81, 5, 13, 1);
        olhoBrasa(g, 82, -98, 13, 7.5, -0.3);
        olhoBrasa(g, 112, -100, 6, 4.5, -0.2);
        pol(g, [[64, -112], [98, -96], [96, -106], [70, -120]], P, 0);
        rachadura(g, [[48, -116], [58, -104], [50, -92]], 2.6);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [50, -64],
      abre: 0.6,
      resto: 0.25,
      fn: (g) => {
        bl(g, [[46, -66], [80, -54], [138, -64], [142, -52], [112, -36], [70, -30], [48, -46]], S, 0);
        presas(g, 84, -55, 136, -63, 4, 12, -1);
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
