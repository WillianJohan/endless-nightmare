// A fauna da mata que anda no chão: alce, cachorro, gato, macaquinho, cobra, ouriço, texugo, sapinho e esquilo. As aves estão em
// galho.js. De dia, pano manso; do avesso, o mesmo pano rasgado.
import { bicho } from './registro.js';
import {
  AV, quadrupede, miudo, rastejante, cara, orelhas, olhinho, caraBrava, bocarra, olhos, espinhos, rasgo, bl, pol, ov, cordao, risco, oval,
  forma, K, pesponto, dentroDe,
} from './moldes.js';

const ROXO = { pelo: AV.pele, sombra: AV.sombra, barriga: AV.sombra, pe: AV.goela };
const nariz = (g, x, y, r = 5.5) => ov(g, x, y, r, r * 0.8, '#3a2630', 1.6);

// ---- alce: pernudo, corcunda, com a galhada em pá e a barbela
const pa = (g, x, y, s, cor, k = 1) => {
  cordao(g, [[x, y], [x + s * 16 * k, y - 10 * k]], 7 * k, cor, 3);
  bl(
    g,
    [[x + s * 10 * k, y - 4 * k], [x + s * 34 * k, y - 8 * k], [x + s * 56 * k, y - 26 * k, 1], [x + s * 47 * k, y - 27 * k], [x + s * 52 * k, y - 44 * k, 1],
      [x + s * 39 * k, y - 35 * k], [x + s * 36 * k, y - 54 * k, 1], [x + s * 26 * k, y - 38 * k], [x + s * 17 * k, y - 50 * k, 1], [x + s * 12 * k, y - 24 * k]],
    cor,
    3.2,
  );
};
const canela = (n, x, y, cor, casco, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -62],
  fn: (g) => {
    bl(g, [[x - 8, -62, 1], [x - 5, -30], [x - 6, y, 1], [x + 8, y, 1], [x + 5, -30], [x + 8, -62, 1]], cor, 0);
    pol(g, [[x - 7, y], [x - 6, y - 9], [x + 6, y - 9], [x + 9, y]], casco, 0);
  },
});
const alce = (av) => {
  const [pelo, escuro, claro] = av ? [AV.pele, AV.sombra, '#8a5ac0'] : ['#7d5238', '#5a3a2c', '#a87a54'];
  const casco = av ? AV.goela : '#3a2630';
  const meia = av ? AV.sombra : '#cdb491';
  return [
    canela('p0', -38, 0, meia, casco, 1),
    canela('p1', 14, 0, meia, casco, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-56, -92], fn: (g) => bl(g, [[-54, -100], [-68, -96], [-66, -78], [-54, -84]], escuro, 3) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        if (av) espinhos(g, [[-34, -110, -0.4], [-12, -118, -0.1], [10, -122, 0.1]], 26);
        dentroDe(g, [[-60, -62], [-58, -98], [-28, -108], [10, -124], [42, -108], [46, -72], [18, -52], [-32, -50]], pelo, () => {
          forma(g, [[-80, -72], [-30, -66], [14, -62], [60, -74], [50, -30], [-70, -30]], escuro);
          forma(g, [[-10, -130], [36, -126], [40, -98], [6, -96]], claro);
        });
        if (av) rasgo(g, -26, -82, 1.3);
        else pesponto(g, [[-10, -114], [-14, -54]], '#f7e7c4', 11, 5);
      },
    },
    canela('p2', -24, 4, meia, casco, 0),
    canela('p3', 30, 4, meia, casco, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [34, -100],
      fn: (g) => {
        const osso = av ? '#e8dcc0' : '#dcc7a0';
        pa(g, 36, -142, -1, osso, av ? 1.3 : 1.05);
        pa(g, 56, -142, 1, osso, av ? 1.3 : 1.05);
        // na galhada do candelabro ardem velas
        if (av)
          for (const [x, y] of [[-10, -212], [14, -206], [80, -206], [104, -212]]) {
            pol(g, [[x - 5, y + 14], [x - 5, y - 4], [x + 5, y - 4], [x + 5, y + 14]], '#f1ead8', 2);
            bl(g, [[x - 6, y - 6], [x - 2, y - 18], [x + 1, y - 28, 1], [x + 6, y - 14], [x + 4, y - 5]], AV.olho, 2);
          }
        bl(g, [[26, -88], [28, -124], [48, -132], [56, -104], [50, -82]], pelo, 3.2);
        bl(g, [[30, -132], [10, -142], [14, -126], [30, -120]], pelo, 3.2);
        bl(g, [[50, -84], [44, -70], [50, -56, 1], [58, -72], [60, -86]], escuro, 3); // a barbela
        dentroDe(g, [[28, -124], [38, -146], [58, -144], [78, -124], [98, -110], [100, -92], [84, -84], [62, -92], [38, -100]], pelo, () =>
          forma(g, [[74, -130], [110, -120], [108, -78], [74, -80]], claro), 3.6);
        ov(g, 93, -103, 4.4, 5, K, 0);
        if (av) olhos(g, 50, -128, 9, 20);
        else {
          olhinho(g, 54, -127, 6.6);
          risco(g, [[78, -90], [90, -89], [97, -94]], 2.6);
        }
      },
    },
    ...(av ? [bocarra(86, -88, 34, 18)] : []),
  ];
};
bicho('alce', false, { alto: 200, pecas: alce(false) });
bicho('alce', true, { e: 1.04, alto: 236, pecas: alce(true) });

// ---- cachorro do mato: magro, orelha em pé com a ponta caída, rabo em gancho
const remendo = (cor) => (g, topo) => bl(g, [[-34, topo + 2], [-8, topo - 8], [4, topo + 14], [-20, topo + 24]], cor, 0);
bicho('cachorro', false, {
  e: 0.86,
  alto: 122,
  pecas: quadrupede({
    c: { pelo: '#c79a5e', sombra: '#9a7042', barriga: '#efdcb8', pe: '#efdcb8' },
    h: 32,
    marcas: remendo('#8a5f3a'),
    rabo: (g, t) => cordao(g, [[-38, t + 18], [-58, t + 4], [-64, t - 18], [-52, t - 28]], 9, '#c79a5e', 3),
    cabeca: (g) => {
      orelhas(g, '#8a5f3a', '#e0a48c', { alto: 22, larg: 12, cai: -4 });
      cara(g, '#c79a5e', '#efdcb8', 14);
      nariz(g, 74, -66, 6.5);
      olhinho(g, 28, -78, 6.6);
      ov(g, 50, -79, 4, 5.6, K, 0);
      risco(g, [[46, -56], [58, -52], [68, -57]], 2.6);
      bl(g, [[56, -54], [54, -42], [62, -38], [66, -46], [64, -54]], '#e58a96', 2);
    },
  }),
});
bicho('cachorro', true, {
  e: 0.94,
  alto: 130,
  pecas: quadrupede({
    c: ROXO,
    h: 32,
    avesso: true,
    rabo: (g, t) => cordao(g, [[-38, t + 18], [-60, t + 8], [-70, t - 12], [-60, t - 30]], 7, AV.linha, 3),
    marcas: remendo('#8a5ac0'),
    cabeca: (g) => {
      orelhas(g, AV.sombra, AV.goela, { alto: 26, larg: 12, cai: -4 });
      cara(g, '#7a58b0', AV.sombra, 14);
      caraBrava(g, 26, -78, 9, 24);
      // a costura da bochecha arrebentou
      for (const x of [16, 24, 32]) risco(g, [[x, -62], [x + 5, -50]], 3, AV.linha);
    },
    extra: [bocarra(58, -56, 42, 24)],
  }),
});

// ---- gato do mato: rajado, focinho curto, bigode e rabo anelado
const rajas = (cor) => (g, t, h) => {
  for (const x of [-30, -14, 2, 18]) bl(g, [[x - 4, t - 8], [x + 5, t - 8], [x + 3, t + 14], [x, -h - 2, 1], [x - 2, t + 12]], cor, 0);
};
const raboGato = (g, t, cor, anel) => {
  const pts = [[-38, t + 18], [-62, t + 14], [-74, t - 8], [-66, t - 32]];
  cordao(g, pts, 10, cor, 3);
  for (const [x, y] of pts.slice(1)) ov(g, x, y, 5.4, 4.4, anel, 0);
};
bicho('gato', false, {
  e: 0.72,
  alto: 116,
  pecas: quadrupede({
    c: { pelo: '#d2a35c', sombra: '#a87a42', barriga: '#f5e4c2', pe: '#f5e4c2' },
    h: 26,
    marcas: rajas('#6f4a38'),
    rabo: (g, t) => raboGato(g, t, '#d2a35c', '#6f4a38'),
    cabeca: (g) => {
      orelhas(g, '#d2a35c', '#e0a48c', { alto: 17, larg: 13, xs: [14, 44] });
      cara(g, '#d2a35c', '#f5e4c2', 1);
      for (const x of [22, 30, 38]) risco(g, [[x, -97], [x, -87]], 3.6, '#6f4a38');
      for (const [x, y] of [[24, -77], [48, -77]]) {
        ov(g, x, y, 7, 7.4, '#b7d65a', 2.4);
        oval(g, x + 1, y, 2.2, 5.6, K);
      }
      nariz(g, 40, -66, 4);
      risco(g, [[32, -58], [40, -61], [48, -58]], 2.4);
      for (const s of [-1, 1]) for (const d of [0, 6]) risco(g, [[40 + s * 14, -63 + d], [40 + s * 36, -66 + d * 1.6]], 1.6, '#fff3d6');
    },
  }),
});
bicho('gato', true, {
  e: 0.86,
  alto: 124,
  pecas: quadrupede({
    c: ROXO,
    h: 28,
    avesso: true,
    marcas: rajas(AV.goela),
    rabo: (g, t) => raboGato(g, t, AV.sombra, AV.espinho),
    cabeca: (g) => {
      orelhas(g, AV.pele, AV.goela, { alto: 24, larg: 13, xs: [14, 44] });
      cara(g, '#7a58b0', AV.sombra, 1);
      caraBrava(g, 24, -78, 10, 24);
    },
    extra: [
      bocarra(42, -56, 42, 24),
      // as garras de lâmina na pata da frente
      { n: 'lamina', papel: 'perna', fase: 1, pivo: [24, -28], fn: (g) => { for (const x of [26, 34, 42]) pol(g, [[x - 4, -8], [x + 15, 4], [x + 2, 4]], '#dfe8ff', 2); } },
    ],
  }),
});

// ---- texugo: baixo, gordo, com a cara listrada
const listra = (g, clara, escura) => {
  bl(g, [[4, -72], [10, -92], [30, -100], [50, -91], [72, -66], [58, -62], [30, -66]], clara, 0);
  bl(g, [[6, -80], [20, -92], [42, -86], [62, -70], [44, -70], [18, -70]], escura, 0);
};
bicho('texugo', false, {
  e: 0.84,
  alto: 96,
  pecas: quadrupede({
    c: { pelo: '#8d8a94', sombra: '#3f3540', barriga: '#3f3540', pe: '#2e2530' },
    h: 18,
    gordo: 7,
    marcas: (g, t) => { for (let i = 0; i < 8; i++) risco(g, [[-36 + i * 9, t + 6 + (i % 2) * 7], [-40 + i * 9, t + 15 + (i % 2) * 7]], 3, '#c9c6d0'); },
    rabo: (g, t) => bl(g, [[-38, t + 12], [-60, t + 16], [-62, t + 28], [-38, t + 26]], '#c9c6d0', 3),
    cabeca: (g) => {
      for (const x of [12, 38]) ov(g, x, -96, 8, 7, '#3f3540', 3);
      cara(g, '#f4eee2', '#f4eee2', 14);
      listra(g, '#f4eee2', '#3a2e3a');
      nariz(g, 74, -65, 6.5);
      ov(g, 36, -79, 5, 5, '#fff3d6', 0);
      ov(g, 37, -79, 3, 3.6, K, 0);
      risco(g, [[48, -54], [60, -52], [68, -57]], 2.4);
    },
  }),
});
bicho('texugo', true, {
  e: 0.96,
  alto: 106,
  pecas: quadrupede({
    c: ROXO,
    h: 20,
    gordo: 8,
    avesso: true,
    rabo: (g, t) => bl(g, [[-38, t + 12], [-62, t + 14], [-64, t + 28], [-38, t + 26]], AV.sombra, 3),
    cabeca: (g) => {
      for (const x of [12, 38]) ov(g, x, -96, 8, 7, AV.sombra, 3);
      cara(g, '#d8d0e4', '#d8d0e4', 14);
      listra(g, '#d8d0e4', AV.goela);
      caraBrava(g, 28, -78, 9, 24);
    },
    extra: [
      bocarra(58, -55, 40, 22),
      { n: 'pas', papel: 'perna', fase: 1, pivo: [24, -20], fn: (g) => { for (const x of [22, 32, 42]) bl(g, [[x - 5, -10], [x + 12, -6], [x + 20, 5, 1], [x + 2, 3]], '#f1ead8', 2.2); } },
    ],
  }),
});

// ---- macaquinho: sentado nas pernas curtas, braço comprido e o rabo em caracol
const macaco = (av) => {
  const [pelo, escuro, clara] = av ? [AV.pele, AV.sombra, '#8a5ac0'] : ['#9a6844', '#6f4a38', '#f0d3a8'];
  const braco = (n, x, fase, cor) => ({
    n,
    papel: 'braco',
    fase,
    pivo: [x, -52],
    fn: (g) => {
      cordao(g, [[x, -52], [x + 11, -32], [x + 7, -10]], 8, cor, 3);
      ov(g, x + 7, -7, 6.6, 6, clara, 2.4);
      // do avesso, quem mexe os braços é a linha
      if (av) risco(g, [[x + 7, -8], [x + 2, -130]], 1.8, AV.linha);
    },
  });
  return [
    { n: 'rabo', papel: 'rabo', pivo: [-16, -18], fn: (g) => cordao(g, [[-14, -18], [-38, -12], [-54, -32], [-46, -54], [-32, -50], [-36, -40]], 6, pelo, 3) },
    braco('b0', 6, 1, escuro),
    ...[[-10, 0], [10, 1]].map(([x, fase]) => ({ n: `p${fase}`, papel: 'perna', fase, pivo: [x, -18], fn: (g) => (cordao(g, [[x, -20], [x + 2, -5]], 9, escuro, 3), ov(g, x + 5, -3, 9, 4.6, clara, 2.4)) })),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-18, -16], [-20, -46], [-4, -62], [14, -56], [20, -34], [14, -14]], pelo, () => ov(g, 9, -32, 11, 17, clara, 0), 3.2);
        if (av) rasgo(g, -6, -36, 0.8);
        else pesponto(g, [[-9, -54], [-11, -20]], '#f7e7c4', 8, 3);
      },
    },
    braco('b1', -6, 0, pelo),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [4, -58],
      fn: (g) => {
        for (const x of [-20, 36]) {
          ov(g, x, -80, 10, 11, pelo, 3);
          ov(g, x, -80, 5, 6, clara, 0);
        }
        dentroDe(g, [[-16, -70], [-12, -96], [8, -106], [28, -96], [32, -72], [18, -56], [-4, -56]], pelo, () => {
          oval(g, 4, -84, 11, 12, clara);
          oval(g, 20, -84, 11, 12, clara);
          oval(g, 13, -68, 17, 12, clara);
        }, 3.4);
        if (!av) bl(g, [[2, -102], [6, -116, 1], [10, -106], [16, -114, 1], [16, -102]], pelo, 2.6);
        if (av) olhos(g, 3, -84, 9, 20);
        else {
          for (const x of [5, 21]) olhinho(g, x, -84, 5.4);
          for (const x of [11, 16]) ov(g, x, -73, 1.6, 2, K, 0);
          risco(g, [[4, -65], [13, -61], [23, -66]], 2.6);
        }
      },
    },
    ...(av ? [bocarra(13, -65, 32, 18)] : []),
  ];
};
bicho('macaquinho', false, { e: 0.76, alto: 116, pecas: macaco(false) });
bicho('macaquinho', true, { e: 0.92, alto: 132, pecas: macaco(true) });

// ---- cobra
bicho('cobra', false, {
  e: 0.9,
  alto: 64,
  anda: 'passo',
  pecas: rastejante({
    cor: '#7fae5a',
    barriga: '#e6e2a4',
    marca: '#c9603f',
    cabeca: (g) => {
      cordao(g, [[52, -44], [64, -42], [70, -47]], 2, '#d6304c', 0);
      cordao(g, [[64, -42], [71, -38]], 2, '#d6304c', 0);
      bl(g, [[14, -46], [22, -60], [42, -60], [57, -47], [44, -36], [22, -36]], '#7fae5a', 3.2);
      olhinho(g, 34, -51, 5);
      risco(g, [[34, -40], [46, -40], [54, -45]], 2.2);
    },
  }),
});
bicho('cobra', true, {
  e: 1.14,
  alto: 78,
  anda: 'passo',
  pecas: [
    ...rastejante({
      cor: AV.pele,
      barriga: AV.linha,
      marca: AV.espinho,
      avesso: true,
      cabeca: (g) => {
        bl(g, [[8, -44], [18, -66], [44, -66], [60, -50], [46, -34], [20, -34]], '#7a58b0', 3.4);
        olhos(g, 24, -56, 8, 18);
      },
    }),
    bocarra(46, -42, 32, 20),
  ],
});

// ---- ouriço
const espeto = (g, n, k, cores) => {
  for (let i = 0; i < n; i++) {
    const a = -2.95 + (i / (n - 1)) * 2.25;
    const [x, y] = [-4 + Math.cos(a) * 28, -22 + Math.sin(a) * 20];
    const r = k * (i % 2 ? 1 : 0.8);
    pol(g, [[x - Math.sin(a) * 6, y + Math.cos(a) * 6], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.sin(a) * 6, y - Math.cos(a) * 6]], cores[i % cores.length], 2.2);
  }
};
const focinhoOurico = (g, cor) => {
  ov(g, 16, -36, 7, 7, cor, 2.6);
  bl(g, [[8, -10], [10, -32], [28, -36], [46, -20], [54, -12, 1], [40, -4], [20, -4]], cor, 3);
};
bicho('ourico', false, {
  e: 0.78,
  alto: 62,
  pecas: miudo({
    c: { pelo: '#7a5a48', barriga: '#d9bd96', pe: '#c49a78' },
    costas: (g) => espeto(g, 13, 17, ['#6f4a38', '#8a6448', '#d9c8a4']),
    frente: (g) => { for (const [x, y] of [[-24, -24], [-14, -34], [-2, -38], [-12, -22], [0, -28], [8, -34]]) pol(g, [[x - 4, y + 5], [x - 8, y - 9], [x + 4, y + 2]], '#d9c8a4', 1.6); },
    cabeca: (g) => {
      focinhoOurico(g, '#e6caa2');
      olhinho(g, 32, -23, 5);
      nariz(g, 53, -13, 4.6);
      risco(g, [[34, -9], [42, -8]], 2);
    },
  }),
});
bicho('ourico', true, {
  e: 1.15,
  alto: 90,
  pecas: [
    ...miudo({
      c: { pelo: AV.pele, barriga: AV.sombra, pe: AV.sombra },
      avesso: true,
      // alfinetes de costura no lugar dos espinhos
      costas: (g) => {
        for (let i = 0; i < 11; i++) {
          const a = -3 + (i / 10) * 2.35;
          const [x, y] = [-4 + Math.cos(a) * 24, -22 + Math.sin(a) * 18];
          const r = i % 2 ? 36 : 27;
          cordao(g, [[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 2.6, '#dfe8ff', 1.8);
          ov(g, x + Math.cos(a) * r, y + Math.sin(a) * r, 5, 5, i % 3 ? AV.espinho : AV.olho, 2);
        }
      },
      cabeca: (g) => (focinhoOurico(g, '#7a58b0'), olhos(g, 24, -26, 7, 15)),
    }),
    bocarra(38, -10, 26, 14),
  ],
});

// ---- esquilo: o rabo é maior que ele, e a bolota vai na mão
bicho('esquilo', false, {
  e: 0.74,
  alto: 84,
  anda: 'pulo',
  pecas: miudo({
    c: { pelo: '#c9693a', barriga: '#f7e3c4', pe: '#8a4a2c' },
    rabo: (g) => {
      bl(g, [[-22, -8], [-48, -12], [-66, -40], [-58, -76], [-32, -86], [-20, -70], [-36, -62], [-38, -40], [-22, -28]], '#c9693a', 3.4);
      bl(g, [[-50, -28], [-56, -50], [-46, -72], [-32, -76], [-44, -58], [-44, -38]], '#ea9a62', 0);
    },
    frente: (g) => {
      ov(g, 32, -18, 6.4, 8, '#c4854f', 2.2);
      ov(g, 32, -25, 7, 3.6, '#6f4a38', 2);
    },
    cabeca: (g) => {
      for (const x of [14, 30]) bl(g, [[x - 6, -56], [x - 1, -76, 1], [x + 7, -57]], '#c9693a', 3);
      dentroDe(g, [[4, -36], [8, -56], [26, -62], [44, -52], [52, -42], [42, -32], [20, -28]], '#c9693a', () => forma(g, [[24, -42], [60, -48], [50, -24], [20, -26]], '#f7e3c4'), 3.2);
      olhinho(g, 29, -47, 5.6);
      nariz(g, 51, -43, 3.6);
      for (const y of [-39, -35]) risco(g, [[44, y], [58, y + 2]], 1.4, '#fff3d6');
    },
  }),
});

// ---- sapinho: verde vivo, dedo em bolinha, o papo que incha
bicho('sapinho', false, {
  e: 0.62,
  alto: 58,
  anda: 'pulo',
  pecas: [
    { n: 'pata', papel: 'perna', fn: (g) => (bl(g, [[-36, -4], [-34, -26], [-14, -26], [-12, -6], [-2, 2, 1], [-38, 4, 1]], '#3f9a58', 0), [-34, -22, -8].forEach((x) => ov(g, x, 1, 4.6, 4, '#f08a4b', 1.8))) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-34, -8], [-34, -28], [-14, -42], [18, -44], [38, -28], [36, -8], [12, 0], [-20, 0]], '#5cc46c', () => {
          forma(g, [[2, -20], [28, -24], [48, -8], [28, 8], [0, 6]], '#f6f0b8');
          forma(g, [[-40, -20], [-10, -20], [20, -30], [22, -25], [-8, -14], [-40, -12]], '#ffd36b');
        });
      },
    },
    { n: 'mao', papel: 'perna', fase: 1, fn: (g) => (bl(g, [[18, -14], [30, -12], [31, -2], [38, 3, 1], [16, 4, 1]], '#5cc46c', 0), [20, 29, 38].forEach((x) => ov(g, x, 1, 4.4, 3.8, '#f08a4b', 1.8))) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [12, -36],
      fn: (g) => {
        for (const [x, y] of [[4, -48], [30, -47]]) {
          ov(g, x, y, 12.5, 12, '#5cc46c', 3.2);
          ov(g, x + 1, y - 1, 8, 8, '#e8503a', 2);
          oval(g, x + 2, y - 1, 2.4, 6, K);
        }
        risco(g, [[6, -27], [20, -22], [37, -28]], 3);
      },
    },
  ],
});
