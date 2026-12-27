// Os da água, de dia e do avesso: Peixe (Peixe-Agulha), Tartaruga (Casco Vazio), Polvo (Polvo de Linha), Lula (Lula Lança) e
// Tubarão (Tubarão Descosturado). `afunda` é quantos blocos do desenho ficam debaixo da linha d'água.
import { pesponto, botao, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { olhos, espinhos, rasgo, AV, bl, pol, ov, cordao, xis, risco, forma, K } from './comum.js';

const agua = (tipo, avesso, op) => bicho(tipo, avesso, { anda: 'nado', ...op });

// ---- peixe
const caudaPeixe = (cor) => (g) => bl(g, [[-34, -30], [-66, -58, 1], [-58, -32], [-68, -8, 1], [-34, -22]], cor, 3);
const corpoPeixe = (g, c1, c2) => {
  bl(g, [[-14, -48], [-4, -68, 1], [18, -52]], c2, 3);
  dentroDe(g, [[-42, -28], [-14, -50], [22, -50], [46, -30], [22, -10], [-14, -10]], c1, () =>
    forma(g, [[-50, -22], [0, -18], [50, -26], [40, 4], [-40, 4]], c2), 3.4);
};
agua('peixe', false, {
  alto: 70,
  afunda: 0.3,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-34, -26], fn: caudaPeixe('#d9703a') },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        corpoPeixe(g, '#f0a04a', '#d9703a');
        pesponto(g, [[-6, -46], [-10, -14]], '#fbeed6', 9, 4);
        botao(g, 26, -36, 7, '#3b2d4c', '#5d4a72');
        risco(g, [[34, -20], [42, -24]], 2.4);
      },
    },
  ],
});
agua('peixe', true, {
  alto: 80,
  afunda: 0.3,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-34, -26], fn: caudaPeixe(AV.sombra) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        bl(g, [[34, -38, 1], [92, -32, 1], [34, -24, 1]], '#dfe3f0', 3);
        corpoPeixe(g, AV.pele, AV.sombra);
        espinhos(g, [[-18, -48, -0.4], [2, -54, 0], [20, -48, 0.3]], 20);
        ov(g, 22, -34, 10, 10, AV.olho, 3);
        ov(g, 24, -33, 2.6, 7, K, 0);
        rasgo(g, -14, -28, 0.8);
      },
    },
  ],
});

// ---- tartaruga
const nadadeira = (n, x, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  fn: (g) => bl(g, [[x - 12, -24], [x + 12, -24], [x + 22, -4], [x + 6, 4], [x - 12, -6]], cor, 3),
});
const cascoArte = (g, c1, c2, remendos) => {
  dentroDe(g, [[-62, -22, 1], [-54, -56], [-20, -80], [18, -78], [46, -54], [52, -22, 1], [0, -14]], c1, () =>
    forma(g, [[-70, -34], [0, -26], [60, -36], [60, 0], [-70, 0]], c2), 3.6);
  for (const [x, y, r] of [[-30, -48, 13], [4, -58, 14], [30, -44, 11], [-6, -32, 10]]) ov(g, x, y, r, r * 0.8, remendos, 2.6);
  pesponto(g, [[-56, -26], [0, -18], [48, -26]], '#fbeed6', 9, 4);
};
agua('tartaruga', false, {
  alto: 88,
  afunda: 0.24,
  pecas: [
    nadadeira('p0', -38, '#6a8f4a', 1),
    nadadeira('p1', 26, '#6a8f4a', 0),
    { n: 'rabo', papel: 'rabo', pivo: [-56, -24], fn: (g) => bl(g, [[-54, -32], [-78, -20, 1], [-54, -16]], '#8fb85e', 3) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [42, -34],
      fn: (g) => {
        bl(g, [[34, -30], [48, -56], [78, -62], [96, -46], [88, -28], [56, -20]], '#8fb85e', 3.4);
        botao(g, 72, -46, 7, '#3b2d4c', '#5d4a72');
        risco(g, [[76, -32], [90, -36]], 2.6);
      },
    },
    { n: 'corpo', papel: 'corpo', fn: (g) => cascoArte(g, '#b8834a', '#8a5a34', '#d9a860') },
    nadadeira('p2', -26, '#8fb85e', 0),
    nadadeira('p3', 38, '#8fb85e', 1),
  ],
});
agua('tartaruga', true, {
  alto: 100,
  afunda: 0.24,
  pecas: [
    nadadeira('p0', -38, AV.sombra, 1),
    nadadeira('p1', 30, AV.sombra, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // sem cabeça: só o casco oco, com olhos lá no fundo
        cascoArte(g, '#5a4a7c', '#33264f', '#7a66a8');
        espinhos(g, [[-34, -72, -0.3], [-6, -82, 0], [24, -74, 0.3]], 24);
        bl(g, [[22, -20, 1], [26, -52], [48, -58], [62, -40], [58, -18, 1]], AV.goela, 3.4);
        for (const [x, y] of [[36, -40], [50, -38]]) ov(g, x, y, 5, 6, AV.olho, 0);
      },
    },
    nadadeira('p2', -26, AV.pele, 0),
    nadadeira('p3', 40, AV.pele, 1),
  ],
});

// ---- polvo e lula
const braco = (n, x, dx, cor, fase, ventosa) => ({
  n,
  papel: 'orelha',
  fase,
  pivo: [x, -26],
  fn: (g) => {
    cordao(g, [[x, -28], [x + dx * 0.5, -10], [x + dx, -6], [x + dx * 1.25, -18]], 11, cor, 3);
    if (ventosa) for (const k of [0.5, 0.9]) ov(g, x + dx * k, -7, 2.6, 2.6, ventosa, 0);
  },
});
const cabecaPolvo = (g, c1, c2) =>
  dentroDe(g, [[-34, -26], [-46, -62], [-26, -100], [10, -106], [40, -82], [42, -46], [32, -24], [0, -18]], c1, () =>
    forma(g, [[-60, -110], [-26, -100], [-24, -50], [0, -30], [40, -26], [0, 0], [-60, 0]], c2), 3.6);
agua('polvo', false, {
  alto: 112,
  afunda: 0.26,
  pecas: [
    braco('b0', -26, -34, '#b04a5e', 1),
    braco('b1', 24, 34, '#b04a5e', 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        cabecaPolvo(g, '#e0707a', '#b04a5e');
        botao(g, -2, -54, 12, '#3b2d4c', '#5d4a72');
        ov(g, 27, -54, 7, 11, '#fffaf0', 2.6);
        ov(g, 29, -52, 4, 7, K, 0);
        pesponto(g, [[-20, -92], [4, -98]], '#fbeed6', 8, 4);
      },
    },
    braco('b2', -12, -26, '#e0707a', 0, '#fbd9c8'),
    braco('b3', 12, 26, '#e0707a', 1, '#fbd9c8'),
  ],
});
agua('polvo', true, {
  alto: 122,
  afunda: 0.26,
  pecas: [
    braco('b0', -26, -42, '#7a2038', 1),
    braco('b1', 24, 42, '#7a2038', 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        cabecaPolvo(g, AV.pele, AV.sombra);
        // enrolado de linha vermelha, com os olhos à mostra
        for (const y of [-92, -78, -32]) cordao(g, [[-42, y + 6], [0, y - 4], [40, y + 4]], 5, AV.linha, 2);
        olhos(g, -8, -56, 12, 32);
      },
    },
    braco('b2', -12, -34, AV.linha, 0),
    braco('b3', 12, 34, AV.linha, 1),
  ],
});
const manto = (g, c1, c2) => {
  bl(g, [[-40, -66], [-88, -84, 1], [-74, -52], [-86, -22, 1], [-40, -38]], c2, 3);
  dentroDe(g, [[-70, -52, 1], [-30, -78], [18, -76], [40, -58], [40, -40], [16, -28], [-30, -30]], c1, () =>
    forma(g, [[-80, -46], [0, -42], [50, -50], [50, -10], [-80, -10]], c2), 3.6);
};
const tentaculos = (g, cor, longo) => {
  for (const [y, d] of [[-60, -8], [-50, 2], [-40, 10]]) cordao(g, [[34, y], [62, y + d], [longo, y + d * 0.4]], 8, cor, 2.6);
};
agua('lula', false, {
  alto: 88,
  afunda: 0.42,
  pecas: [
    { n: 'tent', papel: 'rabo', pivo: [36, -50], fn: (g) => tentaculos(g, '#d98fb0', 92) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        manto(g, '#f2b8cc', '#d98fb0');
        botao(g, 22, -54, 9, '#3b2d4c', '#5d4a72');
        pesponto(g, [[-24, -72], [-30, -36]], '#fffaf0', 9, 4);
      },
    },
  ],
});
agua('lula', true, {
  alto: 100,
  afunda: 0.42,
  pecas: [
    { n: 'tent', papel: 'rabo', pivo: [36, -50], fn: (g) => tentaculos(g, '#d6304c', 112) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        manto(g, AV.pele, AV.sombra);
        pol(g, [[-66, -62], [-122, -52], [-66, -42]], '#dfe3f0', 3);
        espinhos(g, [[-26, -76, -0.4], [2, -80, 0]], 20);
        ov(g, 20, -54, 13, 13, AV.olho, 3);
        ov(g, 23, -53, 3.4, 9, K, 0);
        rasgo(g, -20, -52);
      },
    },
  ],
});

// ---- tubarão
const caudaTubarao = (cor) => (g) => bl(g, [[-86, -44], [-134, -98, 1], [-116, -46], [-128, -14, 1], [-86, -28]], cor, 3.6);
const tubaraoArte = (g, c1, c2, barriga) => {
  bl(g, [[-26, -74], [-14, -132, 1], [26, -76]], c2, 3.6);
  dentroDe(g, [[-98, -36], [-50, -72], [14, -86], [72, -74], [112, -48, 1], [84, -24], [20, -8], [-50, -18]], c1, () =>
    forma(g, [[-110, -34], [-30, -34], [40, -44], [120, -46], [90, 10], [-90, 10]], barriga), 3.8);
  bl(g, [[-6, -28], [-26, 6, 1], [22, -20]], c2, 3.2);
};
agua('tubarao', false, {
  alto: 134,
  afunda: 0.5,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-88, -36], fn: caudaTubarao('#4c6a86') },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        tubaraoArte(g, '#6f93b0', '#4c6a86', '#e8eef0');
        // boca costurada que abriu, com os dentes à mostra
        bl(g, [[52, -44, 1], [82, -48], [104, -48, 1], [82, -32], [62, -32]], AV.goela, 3);
        for (const x of [60, 72, 84, 95]) pol(g, [[x - 5, -47], [x, -36], [x + 5, -48]], '#fffaf0', 1.6);
        botao(g, 62, -62, 8, '#2a2036', '#5d4a72');
        risco(g, [[50, -78], [72, -70]], 4);
        for (const x of [24, 33, 42]) risco(g, [[x, -58], [x - 4, -38]], 2.6);
        pol(g, [[-56, -62], [-28, -70], [-24, -48], [-50, -42]], '#8fb0c8', 2.4);
        pesponto(g, [[-54, -59], [-30, -66], [-27, -50], [-48, -45], [-54, -59]], '#fbeed6', 7, 3);
      },
    },
  ],
});
agua('tubarao', true, {
  alto: 144,
  afunda: 0.5,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-88, -36], fn: caudaTubarao(AV.sombra) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        tubaraoArte(g, AV.pele, AV.sombra, '#a892c8');
        espinhos(g, [[-64, -64, -0.5], [-40, -74, -0.3], [36, -82, 0.2]], 26);
        bl(g, [[36, -46, 1], [76, -56], [110, -50, 1], [86, -20], [52, -22]], AV.goela, 3.4);
        for (const x of [46, 60, 74, 88]) pol(g, [[x - 7, -50], [x, -33], [x + 7, -52]], AV.dente, 1.8);
        for (const x of [58, 72, 85]) pol(g, [[x - 6, -22], [x, -35], [x + 6, -23]], AV.dente, 1.8);
        ov(g, 58, -68, 11, 11, AV.olho, 3);
        ov(g, 61, -67, 3, 8, K, 0);
        risco(g, [[42, -86], [72, -78]], 5);
        // o talho nas costas, com o enchimento saindo
        rasgo(g, -28, -48, 1.5);
        xis(g, 6, -56, 7, AV.linha);
      },
    },
  ],
});
