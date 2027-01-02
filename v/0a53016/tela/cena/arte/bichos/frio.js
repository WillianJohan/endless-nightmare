// Os do rochedo e do nevado: cabra, águia, lagarto, raposa branca, coruja da neve e lebre branca. De dia, pano manso; do avesso,
// breu com brasa. O lagarto se esconde à noite.
import { bicho } from './registro.js';
import { ave, cara, dentroDe, olhinho, orelhas, pesponto, quadrupede } from './moldes.js';
import { BRASA, BREU, K, bl, cordao, forma, goela, olhoBrasa, ov, oval, pol, pontos, presas, rachadura, risco } from './comum.js';

const { pano: P, sombra: S, dente: D } = BREU;
const nariz = (g, x, y, r = 5) => ov(g, x, y, r, r * 0.8, '#3a2630', 1.6);
// perna de breu, fina no meio, com garra se pedir
const perna = (n, x, h, w, cor, fase, garra) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => {
    bl(g, [[x - w * 0.7, -h, 1], [x - w * 0.3, -h * 0.5], [x - w * 0.5, 0, 1], [x + w, 0, 1], [x + w * 0.4, -h * 0.45], [x + w * 0.7, -h, 1]], cor, 0);
    if (garra) for (const d of [0, 7]) pol(g, [[x + d - 3, 1], [x + d + 3, -8], [x + d + 8, 2]], D, 1.6);
  },
});
const queixo = (pivo, fn, abre = 0.55) => ({ n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo, abre, resto: 0.25, fn });

// ---- cabra: felpuda, de chifre curvo, barbicha e casco escuro
const chifre = (g, x, y, k, cor, anel) => {
  const l = [[x, y], [x - 6 * k, y - 20 * k], [x - 24 * k, y - 28 * k], [x - 38 * k, y - 16 * k]];
  cordao(g, l, 8 * k, cor, 3);
  for (const [u, v] of l.slice(1, 3)) risco(g, [[u - 4, v - 3], [u + 4, v + 4]], 2.4, anel);
};
bicho('cabra', false, {
  e: 0.98,
  alto: 142,
  pecas: quadrupede({
    c: { pelo: '#efe6d6', sombra: '#b9a994', barriga: '#cdbda6', pe: '#4a3a40' },
    h: 34,
    gordo: 4,
    marcas: (g, t) => {
      bl(g, [[-46, t - 6], [-20, t - 10], [-16, t + 16], [-30, t + 24], [-48, t + 16]], '#a07a5c', 0);
      for (let i = 0; i < 6; i++) risco(g, [[-34 + i * 12, t + 20 + (i % 2) * 5], [-38 + i * 12, t + 32 + (i % 2) * 5]], 3, '#b9a994');
    },
    rabo: (g, t) => bl(g, [[-38, t + 14], [-52, t - 4, 1], [-54, t + 12], [-42, t + 24]], '#efe6d6', 3),
    cabeca: (g) => {
      chifre(g, 36, -94, 1, '#a08a6c', '#6f5a48');
      bl(g, [[10, -84], [-14, -84], [-10, -72], [12, -74]], '#b9a994', 3);
      bl(g, [[48, -50], [50, -28, 1], [60, -36], [62, -52]], '#cdbda6', 2.6);
      cara(g, '#efe6d6', '#e2c9b0', 12);
      chifre(g, 24, -94, 1.1, '#c0a884', '#8a725a');
      nariz(g, 72, -67, 5);
      ov(g, 34, -78, 6.4, 6.4, '#f2c14a', 2.4);
      pol(g, [[29, -80], [39, -80], [39, -76], [29, -76]], K, 0);
      risco(g, [[56, -54], [64, -53], [70, -58]], 2.4);
    },
  }),
});
// ---- Bode Rachado: só testa e chifre, a corcunda aberta em rachaduras
const espiral = (g, x, y, k, cor) => {
  cordao(g, [[x, y], [x - 16 * k, y - 34 * k], [x - 54 * k, y - 42 * k], [x - 74 * k, y - 14 * k], [x - 58 * k, y + 10 * k], [x - 40 * k, y - 2 * k]], 13 * k, cor, 3);
  for (const [u, v] of [[-14, -30], [-34, -41], [-56, -39], [-71, -18]]) risco(g, [[x + u * k - 5, y + v * k - 5], [x + u * k + 5, y + v * k + 6]], 3, BREU.osso);
};
bicho('cabra', true, {
  e: 1.02,
  alto: 178,
  contorno: 8,
  peso: 0.6,
  passada: 8,
  pecas: [
    perna('p0', -46, 46, 15, S, 1),
    perna('p1', 22, 50, 15, S, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-52, -84], [-74, -108], [-34, -100]], [[-28, -104], [-38, -138], [-4, -114]], [[0, -114], [2, -146], [28, -110]]]) pol(g, l, S, 0);
        dentroDe(g, [[-66, -38], [-68, -72], [-36, -102], [10, -114], [48, -98], [54, -58], [24, -36], [-24, -34]], P, () =>
          forma(g, [[-90, -50], [-20, -44], [70, -58], [70, 0], [-90, 0]], S));
        rachadura(g, [[-46, -88], [-30, -72], [-40, -58], [-20, -46]], 3.4);
        rachadura(g, [[-30, -72], [-8, -76], [4, -60]], 2.6);
        pontos(g, [[10, -100], [28, -74]], 5, 11);
        for (const x of [-54, -34, -12, 12]) pol(g, [[x - 9, -40], [x - 2, -18], [x + 9, -40]], S, 0);
      },
    },
    perna('p2', -30, 48, 16, P, 0),
    perna('p3', 40, 52, 16, P, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -86],
      fn: (g) => {
        espiral(g, 74, -112, 0.9, '#6c6072');
        bl(g, [[24, -76], [30, -112], [60, -128], [88, -114], [122, -78], [126, -62], [108, -58], [70, -62], [44, -58]], P, 0);
        presas(g, 82, -64, 124, -63, 4, 10, 1);
        espiral(g, 58, -112, 1.15, '#8b7d8c');
        olhoBrasa(g, 82, -96, 11, 7, 0.3);
        oval(g, 116, -72, 3, 3.6, BRASA);
        rachadura(g, [[66, -122], [72, -108], [64, -98]], 2.6);
      },
    },
    queixo([66, -62], (g) => {
      bl(g, [[60, -66], [88, -56], [120, -58], [112, -44], [84, -42]], S, 0);
      for (const [x, y] of [[76, -46], [88, -44], [100, -46]]) pol(g, [[x - 6, y], [x - 4, y + 30], [x + 6, y]], S, 0);
    }, 0.4),
  ],
});

// ---- as aves de rapina, com a asa larga de pontas separadas
const asa = (g, c1, c2, ponta) => {
  bl(g, [[14, -50], [12, -92], [-6, -130], [-24, -156, 1], [-29, -134], [-46, -146, 1], [-46, -122], [-64, -128, 1], [-58, -104], [-74, -100, 1], [-54, -76], [-34, -52], [-10, -42]], c1, 3.4);
  bl(g, [[-24, -156, 1], [-29, -134], [-46, -146, 1], [-46, -122], [-64, -128, 1], [-58, -104], [-74, -100, 1], [-54, -88], [-22, -124]], ponta, 1.6);
  for (const l of [[[4, -62], [-14, -108]], [[-10, -58], [-34, -102]], [[-20, -54], [-48, -86]]]) risco(g, l, 3, c2);
};
const dobrada = (g, c1, ponta) => {
  bl(g, [[12, -58], [4, -32], [-22, -22], [-60, -18, 1], [-36, -42], [-18, -62]], c1, 3.2);
  bl(g, [[-22, -23], [-60, -18, 1], [-38, -40]], ponta, 1.6);
};
const pes = (g, cor, k = 1) => {
  for (const x of [-4, 11]) {
    cordao(g, [[x, -26], [x + 1, -5]], 4.8 * k, cor, 2.2);
    for (const d of [-8, 0, 8]) cordao(g, [[x + 1, -6], [x + 2 + d * k, 0]], 3.2 * k, cor, 1.8);
  }
};
// asa de breu: dedos de lâmina e a costura acesa
const asaBreu = (g, cor, dedo) => {
  bl(g, [[14, -48], [10, -92], [-10, -118], [-40, -112], [-56, -88], [-40, -58], [-10, -40]], cor, 0);
  for (const [x, y, u, v] of [[4, -98, -10, -172], [-14, -112, -44, -168], [-32, -108, -76, -146], [-46, -94, -92, -112], [-46, -76, -88, -76]]) pol(g, [[x - 8, y + 4], [u, v], [x + 9, y + 9]], dedo, 2);
  pontos(g, [[4, -58], [-22, -98]], 5, 11);
};
const rapinaBreu = ({ corpo, cabeca, dedo, extra = [] }) => [
  { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -54], fn: (g) => (g.translate(14, 4), asaBreu(g, S, dedo)) },
  { n: 'pes', papel: 'garra', fn: (g) => pes(g, BREU.osso, 1.3) },
  { n: 'corpo', papel: 'corpo', fn: corpo },
  { n: 'fechada', papel: 'fechada', fn: (g) => dobrada(g, S, dedo) },
  { n: 'perto', papel: 'aberta', fase: 0, pivo: [2, -54], fn: (g) => asaBreu(g, P, dedo) },
  { n: 'cabeca', papel: 'cabeca', pivo: [20, -64], fn: cabeca },
  ...extra,
];
const peitoBreu = (g) => {
  for (const l of [[[-24, -40], [-72, -44], [-34, -30]], [[-26, -34], [-66, -20], [-22, -24]]]) pol(g, l, S, 0);
  dentroDe(g, [[-36, -34], [-26, -62], [6, -74], [32, -60], [26, -30], [0, -18], [-22, -22]], P, () => forma(g, [[-50, -40], [0, -30], [40, -40], [30, 0], [-50, 0]], S));
  rachadura(g, [[8, -62], [16, -48], [6, -40], [14, -28]], 3);
};

// ---- águia: escura, de cabeça branca e bico grande
bicho('aguia', false, {
  e: 1.02,
  alto: 116,
  anda: 'rapina',
  pecas: [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -54], fn: (g) => (g.translate(12, 4), asa(g, '#4e382e', '#3a2a26', '#33242a')) },
    { n: 'pes', papel: 'garra', fn: (g) => pes(g, '#f0b840', 1.15) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        bl(g, [[-24, -34], [-62, -24, 1], [-67, -36], [-60, -48, 1], [-22, -52]], '#f4eee2', 3.2);
        dentroDe(g, [[-36, -36], [-24, -62], [6, -74], [31, -60], [27, -32], [0, -18], [-22, -22]], '#6b4a38', () => {
          forma(g, [[-50, -34], [0, -32], [40, -44], [30, 0], [-50, 0]], '#4e382e');
          for (const [x, y] of [[8, -54], [18, -48], [8, -40], [18, -34]]) risco(g, [[x - 4, y], [x, y + 4], [x + 4, y]], 2.6, '#8f6a50');
        }, 3.4);
        pesponto(g, [[-18, -58], [-14, -28]], '#f7e7c4', 9, 3.4);
      },
    },
    { n: 'fechada', papel: 'fechada', fn: (g) => dobrada(g, '#5a4034', '#33242a') },
    { n: 'perto', papel: 'aberta', fase: 0, pivo: [2, -54], fn: (g) => asa(g, '#6b4a38', '#4e382e', '#33242a') },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [20, -64],
      fn: (g) => {
        bl(g, [[2, -60, 1], [0, -74], [8, -96], [30, -106], [50, -92], [48, -72], [38, -62, 1], [28, -70], [20, -58, 1], [12, -68]], '#fbf6ea', 3.4);
        bl(g, [[44, -95], [66, -92], [72, -76], [66, -62, 1], [58, -76], [44, -77]], '#f0b840', 2.8);
        ov(g, 35, -88, 5.4, 5.4, '#f0b840', 2.2);
        oval(g, 36, -88, 2.2, 3, K);
        risco(g, [[24, -99], [45, -91]], 5);
      },
    },
  ],
});
bicho('aguia', true, {
  e: 1.06,
  alto: 124,
  anda: 'rapina',
  contorno: 8,
  pecas: rapinaBreu({
    dedo: '#c9cfe6',
    corpo: peitoBreu,
    cabeca: (g) => {
      for (const l of [[[6, -88], [-22, -104], [12, -100]], [[14, -98], [-4, -126], [28, -106]]]) pol(g, l, S, 0);
      bl(g, [[4, -60], [2, -88], [22, -108], [48, -102], [54, -80], [40, -62]], P, 0);
      bl(g, [[44, -100], [78, -96], [88, -70], [78, -50, 1], [68, -72], [46, -76]], '#c9cfe6', 2.8);
      olhoBrasa(g, 36, -88, 10, 6.5, 0.25);
      pol(g, [[20, -104], [50, -92], [48, -100], [28, -110]], P, 0);
    },
  }),
});

// ---- coruja da neve: branca pintada, redonda, de olho amarelo
bicho('corujaNeve', false, {
  e: 0.94,
  alto: 106,
  anda: 'rapina',
  pecas: ave({
    c: { pena: '#f6f4f0', asa: '#e4e2ea', longe: '#c6c6d6', ponta: '#8d8ca4', peito: '#ffffff', pe: '#d9d3cf' },
    gorda: 11,
    peito: (g) => { for (const [x, y] of [[-14, -56], [-4, -48], [-16, -42], [4, -58], [12, -48], [6, -38], [16, -34]]) risco(g, [[x - 3, y], [x, y + 3], [x + 3, y]], 2.4, '#a5a4ba'); },
    rabo: (g) => [['#c6c6d6', 0], ['#e4e2ea', 4]].forEach(([cor, d]) => bl(g, [[-16, -30 + d], [-44, -20 + d], [-52 + d, -6 + d, 1], [-32, -10 + d], [-12, -18]], cor, 2.8)),
    cabeca: (g) => {
      ov(g, 12, -76, 31, 27, '#fbfaf8', 3.4);
      for (const [x, y] of [[2, -98], [14, -100], [26, -97]]) risco(g, [[x, y], [x + 1, y + 5]], 2.6, '#a5a4ba');
      for (const x of [-1, 25]) {
        ov(g, x, -75, 13.5, 14, '#e4e2ea', 0);
        ov(g, x, -76, 9, 9, '#ffd23e', 2.6);
        oval(g, x + 1, -76, 4.4, 5, K);
        oval(g, x - 1, -79, 1.7, 1.7, '#fff');
      }
      bl(g, [[7, -72], [17, -72], [13, -58, 1]], '#4a4452', 2);
    },
  }),
});
// ---- Coruja de Agulha: a cara partida em dois poços acesos, e agulha no lugar de pena
bicho('corujaNeve', true, {
  e: 1.02,
  alto: 124,
  anda: 'rapina',
  contorno: 8,
  pecas: rapinaBreu({
    dedo: '#e6ecff',
    corpo: (g) => {
      for (let i = 0; i < 7; i++) cordao(g, [[-26 + i * 3, -30 - i * 5], [-70 + i * 6, -30 - i * 11]], 2.4, '#e6ecff', 1.6);
      peitoBreu(g);
    },
    cabeca: (g) => {
      for (const s of [-1, 1]) for (const [d, h] of [[10, 36], [20, 26], [28, 14]]) pol(g, [[14 + s * (d - 5), -96], [14 + s * (d + 10), -98 - h], [14 + s * (d + 7), -88]], s < 0 ? S : P, 0);
      oval(g, 14, -78, 37, 29, P);
      for (const [x, r] of [[-3, 14], [31, 12]]) {
        oval(g, x, -78, r + 4, r + 5, S);
        olhoBrasa(g, x, -78, r * 0.75, r * 0.85);
      }
      pol(g, [[8, -72], [20, -72], [15, -46]], '#e6ecff', 2.2);
      rachadura(g, [[14, -106], [17, -94], [12, -84]], 2.6);
    },
  }),
});

// ---- lagarto: comprido e rasteiro, de costas pintadas
const pataLagarto = (n, x, fase, cor) => ({ n, papel: 'perna', fase, pivo: [x, -12], fn: (g) => (cordao(g, [[x, -13], [x + 7, -8], [x + 5, -2]], 6, cor, 2.6), [0, 6, 12].forEach((d) => cordao(g, [[x + 4, -2], [x + d, 1]], 2.4, cor, 1.6))) });
bicho('lagarto', false, {
  e: 0.8,
  alto: 48,
  passada: 8,
  pecas: [
    pataLagarto('p0', -28, 1, '#8a7a4a'),
    pataLagarto('p1', 14, 0, '#8a7a4a'),
    { n: 'rabo', papel: 'rabo', pivo: [-36, -14], fn: (g) => bl(g, [[-32, -24], [-64, -16], [-92, -4], [-116, -12, 1], [-90, 2], [-60, -2], [-32, -8]], '#b59f5c', 3) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-44, -14], [-34, -28], [0, -32], [28, -26], [32, -14], [10, -6], [-30, -6]], '#b59f5c', () => {
          forma(g, [[-60, -13], [0, -12], [50, -16], [40, 4], [-60, 4]], '#ece0b0');
          for (const x of [-30, -14, 2, 18]) bl(g, [[x - 6, -34], [x + 6, -34], [x + 3, -22], [x - 3, -20]], '#4f7f86', 0);
        }, 3.2);
        pesponto(g, [[-34, -16], [20, -18]], '#f7e7c4', 9, 3);
      },
    },
    pataLagarto('p2', -18, 0, '#b59f5c'),
    pataLagarto('p3', 24, 1, '#b59f5c'),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [26, -20],
      fn: (g) => {
        dentroDe(g, [[20, -16], [22, -34], [38, -42], [58, -34], [70, -22], [58, -13], [34, -10]], '#b59f5c', () => forma(g, [[10, -20], [80, -24], [80, 0], [10, 0]], '#ece0b0'), 3.2);
        olhinho(g, 42, -32, 5.4);
        risco(g, [[48, -19], [60, -20], [67, -24]], 2.2);
      },
    },
  ],
});

// ---- raposa branca: fofa, de orelha curta e o rabo enorme
bicho('raposaBranca', false, {
  e: 0.8,
  alto: 118,
  pecas: quadrupede({
    c: { pelo: '#f8f6f4', sombra: '#c4c8da', barriga: '#dcdfec', pe: '#8f94ae' },
    h: 24,
    gordo: 5,
    rabo: (g, t) => {
      bl(g, [[-34, t + 24], [-62, t + 38], [-100, t + 22], [-114, t - 18], [-88, t - 26], [-62, t - 8], [-34, t + 8]], '#f8f6f4', 3.6);
      bl(g, [[-114, t - 18], [-104, t + 12], [-88, t + 2], [-88, t - 24]], '#c4c8da', 0);
    },
    marcas: (g, t) => { for (const x of [-26, -8, 10]) risco(g, [[x, t + 16], [x - 4, t + 26]], 3, '#c4c8da'); },
    cabeca: (g) => {
      orelhas(g, '#f8f6f4', '#e3b7bd', { alto: 12, larg: 13, xs: [14, 44] });
      cara(g, '#f8f6f4', '#e6e8f2', 13);
      bl(g, [[2, -62], [-6, -54, 1], [6, -54], [4, -44, 1], [18, -50]], '#f8f6f4', 2.6);
      nariz(g, 74, -66, 6);
      olhinho(g, 30, -77, 6);
      ov(g, 51, -78, 3.6, 5, K, 0);
      risco(g, [[48, -55], [60, -52], [69, -58]], 2.4);
    },
  }),
});
// ---- Raposa de Geada: magra e comprida, com o rabo virado em cacos de gelo
bicho('raposaBranca', true, {
  e: 0.96,
  alto: 142,
  contorno: 8,
  peso: 0.2,
  passada: 9,
  pecas: [
    perna('p0', -44, 36, 11, S, 1),
    perna('p1', 18, 42, 11, S, 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-54, -44],
      fn: (g) => {
        bl(g, [[-48, -54], [-84, -62], [-108, -86], [-96, -54], [-52, -34]], S, 0);
        for (const [x, y, u, v] of [[-72, -58, -74, -106], [-86, -64, -108, -124], [-98, -74, -146, -112], [-96, -62, -140, -70], [-80, -52, -112, -34]]) pol(g, [[x - 8, y], [u, v], [x + 8, y + 5]], '#bcd4f2', 2);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const [x, y, h] of [[-32, -66, 26], [-10, -76, 32], [14, -82, 28]]) pol(g, [[x - 9, y + 8], [x - 10, y - h], [x + 10, y + 5]], '#bcd4f2', 2);
        dentroDe(g, [[-60, -32], [-58, -56], [-24, -70], [22, -84], [46, -68], [40, -42], [8, -40], [-24, -32]], P, () => forma(g, [[-90, -44], [0, -46], [60, -58], [60, 0], [-90, 0]], S));
        rachadura(g, [[-40, -56], [-22, -46], [-6, -58], [12, -50]], 3);
        pontos(g, [[18, -76], [32, -52]], 5, 10);
      },
    },
    perna('p2', -32, 38, 12, P, 0),
    perna('p3', 34, 46, 12, P, 1, true),
    { n: 'orelha0', papel: 'orelha', na: 'cabeca', fase: 0, pivo: [46, -98], fn: (g) => pol(g, [[36, -94], [22, -138], [58, -102]], S, 0) },
    { n: 'orelha1', papel: 'orelha', na: 'cabeca', fase: 1, pivo: [66, -104], fn: (g) => pol(g, [[56, -102], [64, -148], [80, -100]], P, 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -70],
      fn: (g) => {
        goela(g, [[52, -68], [134, -70], [122, -48], [60, -50]], 74, -60, 16, 7);
        bl(g, [[26, -66], [30, -92], [54, -108], [82, -102], [108, -84], [140, -74, 1], [128, -66], [80, -66], [48, -56]], P, 0);
        presas(g, 70, -66, 132, -69, 6, 11, 1, '#e6ecff');
        olhoBrasa(g, 76, -88, 12, 5.5, 0.25);
      },
    },
    queixo([48, -60], (g) => {
      bl(g, [[46, -62], [78, -54], [126, -56], [104, -42], [66, -42]], S, 0);
      presas(g, 80, -54, 122, -56, 4, 9, -1, '#e6ecff');
    }),
  ],
});

// ---- lebre branca: a orelha comprida de ponta preta e a pata grande de andar na neve
bicho('lebreBranca', false, {
  e: 0.64,
  alto: 104,
  anda: 'pulo',
  pulo: 24,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-48, -30], fn: (g) => ov(g, -52, -30, 11, 10, '#ffffff', 3) },
    { n: 'pata', papel: 'perna', fase: 1, fn: (g) => bl(g, [[-48, -10], [-36, -28], [-14, -22], [-8, -8], [8, -2, 1], [6, 4, 1], [-46, 4, 1]], '#c4c8da', 3) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-50, -14], [-50, -42], [-26, -62], [10, -58], [30, -34], [24, -10], [-14, -4]], '#f8f6f4', () => forma(g, [[-70, -22], [-20, -18], [40, -26], [40, 10], [-70, 10]], '#dcdfec'), 3.4);
        pesponto(g, [[-20, -58], [-26, -14]], '#a5a9c2', 9, 3.4);
      },
    },
    { n: 'mao', papel: 'perna', fase: 0, fn: (g) => bl(g, [[10, -20], [22, -20], [24, -4], [36, 0, 1], [34, 5, 1], [10, 5, 1]], '#f8f6f4', 3) },
    ...[[8, 0, '#dcdfec', -10], [24, 1, '#f8f6f4', 4]].map(([x, fase, cor, cai]) => ({
      n: `orelha${fase}`, papel: 'orelha', fase, pivo: [x + 2, -80],
      fn: (g) => {
        bl(g, [[x - 6, -78], [x - 11 + cai, -112], [x - 4 + cai, -140], [x + 7 + cai, -118], [x + 11, -78]], cor, 3.2);
        bl(g, [[x - 9 + cai, -124], [x - 4 + cai, -140], [x + 5 + cai, -124]], '#3f3a4c', 0);
      },
    })),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [12, -52],
      fn: (g) => {
        dentroDe(g, [[-8, -50], [-4, -78], [22, -88], [46, -76], [52, -56], [34, -40], [6, -40]], '#f8f6f4', () => forma(g, [[20, -58], [60, -64], [60, -30], [10, -34]], '#dcdfec'), 3.4);
        olhinho(g, 22, -64, 6.2);
        nariz(g, 50, -60, 4);
        risco(g, [[40, -49], [47, -52]], 2.2);
      },
    },
  ],
});
// ---- Lebre de Gelo: as orelhas viraram dois pingentes, e as patas da frente, picadores
bicho('lebreBranca', true, {
  e: 0.78,
  alto: 184,
  anda: 'pulo',
  contorno: 8,
  pulo: 30,
  pecas: [
    { n: 'pata', papel: 'perna', fase: 1, fn: (g) => bl(g, [[-70, -40], [-52, -62], [-24, -44], [-30, -16], [2, -4], [4, 3, 1], [-66, 3, 1]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const [x, y, u, v] of [[-60, -62, -92, -84], [-46, -88, -70, -122], [-20, -100, -28, -138]]) pol(g, [[x - 9, y + 8], [u, v], [x + 12, y - 2]], '#bcd4f2', 2);
        dentroDe(g, [[-62, -18], [-72, -56], [-46, -94], [-6, -104], [24, -80], [20, -36], [-10, -12]], P, () => forma(g, [[-90, -40], [-30, -30], [40, -50], [40, 10], [-90, 10]], S));
        rachadura(g, [[-46, -80], [-34, -62], [-44, -48], [-26, -32]], 3);
      },
    },
    {
      n: 'mao',
      papel: 'perna',
      fase: 0,
      fn: (g) => {
        bl(g, [[2, -46], [18, -46], [28, -16], [16, -8], [6, -20]], P, 0);
        for (const [x, u] of [[12, 28], [22, 44]]) pol(g, [[x - 4, -18], [u, 4], [x + 8, -20]], '#bcd4f2', 2);
      },
    },
    ...[[12, 0, -26, S], [38, 1, 20, P]].map(([x, fase, d, cor]) => ({
      n: `orelha${fase}`, papel: 'orelha', na: 'cabeca', fase, pivo: [x, -112],
      fn: (g) => {
        pol(g, [[x - 11, -106], [x + d - 6, -168], [x + d, -196], [x + d + 9, -160], [x + 13, -108]], cor, 0);
        pol(g, [[x + d - 6, -164], [x + d, -206], [x + d + 9, -158]], '#bcd4f2', 2);
      },
    })),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [4, -76],
      fn: (g) => {
        goela(g, [[12, -74], [80, -76], [74, -46], [24, -46]], 36, -60, 15, 8);
        bl(g, [[-14, -72], [-10, -102], [16, -120], [50, -116], [78, -96], [84, -76], [40, -70], [10, -62]], P, 0);
        for (const x of [58, 69]) pol(g, [[x - 5, -76], [x, -42], [x + 6, -77]], '#e6ecff', 2);
        olhoBrasa(g, 36, -94, 12, 9, 0.2);
        olhoBrasa(g, 66, -94, 6.5, 6);
      },
    },
    queixo([10, -62], (g) => (bl(g, [[8, -62], [36, -50], [72, -56], [60, -38], [26, -38]], S, 0), presas(g, 36, -50, 68, -55, 3, 9, -1)), 0.45),
  ],
});
