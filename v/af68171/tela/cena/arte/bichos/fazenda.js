// Os animais da fazenda: ovelha, vaca, porco e galinha. De dia, pano manso; do avesso, breu com neon (comum.js).
// `produto: true` na peça: só aparece quando há o que tirar dele (a lã crescida, o úbere cheio); a do filhote aparece sempre.
import { bicho } from './registro.js';
import { quadrupede, ave, cara, orelhas, olhinho, bl, pol, ov, cordao, risco, oval, forma, K, pesponto, dentroDe } from './moldes.js';
import { BRASA, BREU, QUENTE, olhoBrasa, rachadura, presas, goela, pontos } from './comum.js';

const { pano: P, sombra: S } = BREU;
const PONTO = '#f7e7c4';
// perna do avesso, de estaca
const estaca = (n, x, y, alto, w, cor, fase) => ({
  n, papel: 'perna', fase, pivo: [x, -alto],
  fn: (g) => { pol(g, [[x - w, -alto], [x + w, -alto], [x + w * 0.7, y], [x - w * 0.6, y]], cor, 0); pol(g, [[x - w * 0.8, y - 8], [x + w * 0.8, y - 8], [x + w * 1.1, y], [x - w * 0.9, y]], BREU.osso, 0); },
});
// novelo: tufos em volta de um miolo
const tufos = (g, l, cor, luz) => {
  for (const [x, y, r] of l) ov(g, x, y, r, r, cor, 3);
  for (const [x, y, r] of l) oval(g, x, y, r - 1.5, r - 1.5, cor);
  for (const [x, y, r] of l) risco(g, [[x - r * 0.45, y - r * 0.1], [x - r * 0.1, y - r * 0.5], [x + r * 0.4, y - r * 0.35]], 2.6, luz);
};

// ---- ovelha: um novelo de lã em pé. Tosquiada, fica o corpinho rosado
bicho('ovelha', false, {
  e: 0.98,
  alto: 100,
  pecas: [
    ...quadrupede({
      c: { pelo: '#e9c3ad', sombra: '#4a3a4c', barriga: '#d8a894', pe: '#2e2226' },
      h: 24,
      cabeca: (g) => {
        for (const x of [2, 50]) bl(g, [[x, -86], [x - 14, -88], [x - 20, -74, 1], [x - 4, -76]].map(([a, b, q]) => [x > 20 ? 2 * x - a - 2 : a, b, q]), '#4a3a4c', 3);
        dentroDe(g, [[4, -62], [8, -88], [28, -98], [48, -90], [60, -70], [58, -56], [36, -48], [14, -50]], '#5d4a60', () => forma(g, [[40, -70], [70, -76], [70, -44], [36, -46]], '#7d6780'), 3.6);
        olhinho(g, 38, -78, 6);
        oval(g, 56, -66, 2.6, 2, K);
        risco(g, [[44, -57], [51, -55], [57, -59]], 2.4);
      },
    }).flatMap((p) => (p.n === 'cabeca' ? [{
      n: 'la', papel: 'corpo', produto: true,
      fn: (g) => tufos(g, [[-40, -36, 14], [-22, -30, 14], [0, -29, 14], [20, -33, 14], [-46, -54, 15], [-30, -66, 16], [-8, -71, 17], [14, -67, 16], [30, -52, 15], [-14, -48, 22], [8, -48, 20], [-30, -48, 16]], '#f8efdc', '#dcc9ab'),
    }, p, { n: 'topete', papel: 'corpo', na: 'cabeca', produto: true, fn: (g) => tufos(g, [[14, -92, 9], [27, -98, 10], [38, -92, 8]], '#f8efdc', '#dcc9ab') }] : [p])),
  ],
});
// Ovelha Desfiada: a lã virou arame solto, e por dentro só há dentes
bicho('ovelha', true, {
  e: 1.08,
  alto: 122,
  contorno: 8,
  pecas: [
    estaca('p0', -36, 0, 40, 6, S, 1),
    estaca('p1', 14, 0, 40, 6, S, 0),
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-52, -50], [-80, -46], [-84, -24], [-70, -14]], [[-46, -76], [-70, -96], [-88, -84]], [[-14, -92], [-22, -118], [-4, -124]], [[12, -30], [16, -14], [2, -8]]]) cordao(g, l, 4, S, 0);
        for (const [x, y, r] of [[-46, -42, 15], [-24, -36, 15], [2, -36, 15], [24, -46, 15], [-48, -66, 16], [-28, -82, 17], [-2, -86, 17], [20, -74, 17]]) oval(g, x, y, r, r, S);
        oval(g, -14, -60, 38, 27, P);
        // o fio aceso que vai se soltando da espiral
        const fio = Array.from({ length: 15 }, (_, i) => [-14 + Math.cos(i * 0.85) * (4 + i * 1.9), -60 + Math.sin(i * 0.85) * (3 + i * 1.35)]);
        risco(g, fio, 6, '#14060c');
        risco(g, fio, 3, BRASA);
      },
    },
    estaca('p2', -24, 4, 40, 7, P, 0),
    estaca('p3', 26, 4, 40, 7, P, 1),
    {
      n: 'cabeca', papel: 'cabeca', pivo: [24, -70],
      fn: (g) => {
        // chifres de carretel
        for (const [x, k] of [[24, S], [46, P]]) { cordao(g, [[x + 4, -92], [x - 14, -106], [x - 26, -90], [x - 14, -78]], 7, k, 0); }
        goela(g, [[30, -66], [82, -66], [74, -48], [40, -46]], 58, -56, 14, 7);
        bl(g, [[14, -66], [18, -92], [40, -104], [66, -92], [86, -68, 1], [58, -66], [32, -60]], P, 0);
        presas(g, 38, -65, 84, -68, 5, 11, 1);
        olhoBrasa(g, 50, -83, 10, 8, -0.2);
      },
    },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [30, -58], abre: 0.5, resto: 0.2, fn: (g) => { bl(g, [[24, -60], [52, -50], [78, -54, 1], [68, -38], [38, -36]], S, 0); presas(g, 46, -49, 76, -54, 4, 9, -1); } },
  ],
});

// ---- vaca: malhada, de chifrinho e sininho. O úbere aparece quando há leite
bicho('vaca', false, {
  e: 1.24,
  alto: 106,
  peso: 0.4,
  pecas: quadrupede({
    c: { pelo: '#f6ecda', sombra: '#cdbba4', barriga: '#e4d3ba', pe: '#4a3a40' },
    h: 30,
    gordo: 2,
    rabo: (g, t) => (cordao(g, [[-40, t + 12], [-56, t + 22], [-56, t + 42]], 4.5, '#f6ecda', 3), ov(g, -56, t + 48, 6, 8, '#6b4636', 2.6)),
    marcas: (g, t) => {
      forma(g, [[-46, t - 6], [-24, t - 8], [-16, t + 10], [-28, t + 24], [-50, t + 20]], '#7d5140');
      forma(g, [[2, t - 8], [24, t - 4], [26, t + 14], [12, t + 26], [0, t + 12]], '#7d5140');
    },
    cabeca: (g) => {
      for (const x of [12, 42]) bl(g, [[x - 5, -92], [x - 8 + (x > 20 ? 10 : -4), -112, 1], [x + 6, -96]], '#f3dcae', 3);
      bl(g, [[8, -84], [-12, -90], [-18, -78, 1], [2, -74]], '#7d5140', 3);
      cara(g, '#f6ecda', '#efa9a0', 8);
      bl(g, [[24, -99], [44, -96], [56, -84], [44, -72], [30, -80]], '#7d5140', 0);
      olhinho(g, 42, -82, 6);
      for (const x of [58, 65]) oval(g, x, -62, 2.2, 3, '#8a4a52');
      // o sininho
      cordao(g, [[8, -54], [22, -44], [38, -46]], 4, '#b8404c', 2);
      bl(g, [[17, -45], [29, -45], [33, -30, 1], [13, -30, 1]], '#f2c14a', 2.8);
      oval(g, 23, -28, 3, 3, K);
    },
  }).flatMap((p) => (p.n === 'p2' ? [{ n: 'ubere', papel: 'corpo', produto: true, fn: (g) => { bl(g, [[-16, -30], [-18, -16], [-6, -10], [8, -16], [8, -30]], '#f4a9a4', 3); for (const x of [-11, 0]) ov(g, x, -9, 2.8, 4.4, '#e98f8c', 2); } }, p] : [p])),
});
// Vaca Sineta: o corpo é um sino rachado, e o badalo é a língua
bicho('vaca', true, {
  e: 1.2,
  alto: 142,
  peso: 0.9,
  contorno: 8,
  pecas: [
    estaca('p0', -40, 0, 40, 9, S, 1),
    estaca('p1', 18, 0, 40, 9, S, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-52, -80], fn: (g) => { cordao(g, [[-50, -82], [-76, -78], [-84, -54]], 5, S, 0); ov(g, -84, -48, 8, 9, BREU.osso, 3); } },
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-64, -30, 1], [-56, -46], [-52, -78], [-36, -106], [-8, -116], [20, -106], [38, -78], [42, -46], [50, -30, 1], [-8, -24]], P, () => {
          forma(g, [[-80, -56], [-8, -48], [60, -58], [60, -10], [-80, -10]], S);
          for (const y of [-54, -46]) risco(g, [[-58, y], [-8, y + 6], [46, y]], 4, BREU.osso);
        });
        rachadura(g, [[-20, -112], [-10, -92], [-24, -78], [-8, -62], [-16, -46]], 4);
        rachadura(g, [[-10, -92], [8, -84]], 3);
        pontos(g, [[14, -96], [30, -72]], 5, 11);
      },
    },
    estaca('p2', -28, 4, 36, 10, P, 0),
    estaca('p3', 32, 4, 36, 10, P, 1),
    {
      n: 'cabeca', papel: 'cabeca', pivo: [32, -80],
      fn: (g) => {
        for (const [a, k] of [[[[42, -108], [28, -130], [40, -146, 1], [48, -126], [56, -110]], S], [[[66, -108], [78, -126], [96, -136, 1], [88, -114], [76, -102]], BREU.osso]]) bl(g, a, k, 0);
        goela(g, [[50, -78], [100, -78], [94, -54], [60, -52]], 76, -64, 18, 9);
        bl(g, [[28, -76], [32, -104], [58, -116], [84, -104], [104, -84], [106, -74, 1], [76, -76], [48, -72]], P, 0);
        presas(g, 54, -76, 104, -76, 5, 11, 1);
        olhoBrasa(g, 66, -95, 11, 9, -0.2);
        for (const x of [95, 101]) oval(g, x, -84, 2, 3, BRASA);
      },
    },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [44, -68], abre: 0.45, resto: 0.25, fn: (g) => { cordao(g, [[72, -56], [78, -40], [76, -30]], 6, BREU.lingua, 0); oval(g, 76, -26, 9, 9, BRASA); oval(g, 76, -26, 4, 4, QUENTE); bl(g, [[40, -70], [68, -58], [98, -62, 1], [90, -46], [60, -44]], S, 0); presas(g, 62, -57, 96, -62, 4, 9, -1); } },
  ],
});

// ---- porco: almofada cor-de-rosa, com um remendo
bicho('porco', false, {
  e: 1.02,
  alto: 88,
  pecas: quadrupede({
    c: { pelo: '#f3a9ab', sombra: '#cf8088', barriga: '#f9c6c0', pe: '#8a4a58' },
    h: 18,
    gordo: 6,
    rabo: (g, t) => cordao(g, [[-42, t + 16], [-54, t + 12], [-52, t + 2], [-46, t + 8], [-58, t + 18]], 3.8, '#e28e96', 2.6),
    marcas: (g, t) => {
      forma(g, [[-34, t - 2], [-14, t - 6], [-10, t + 12], [-28, t + 16]], '#d98790');
      pesponto(g, [[-34, t + 13], [-12, t + 13]], PONTO, 7, 3);
    },
    cabeca: (g) => {
      bl(g, [[8, -84], [0, -104, 1], [24, -96]], '#cf8088', 3);
      dentroDe(g, [[2, -60], [6, -86], [28, -97], [50, -90], [58, -72], [54, -52], [30, -44], [10, -48]], '#f3a9ab', () => forma(g, [[20, -56], [60, -56], [56, -36], [16, -38]], '#f9c6c0'), 3.6);
      bl(g, [[34, -90], [42, -108, 1], [54, -86], [46, -78]], '#e28e96', 3);
      ov(g, 60, -67, 9, 11, '#e98f98', 3);
      for (const x of [57, 63]) oval(g, x, -67, 1.8, 3.6, '#7a3a48');
      olhinho(g, 38, -76, 5.4);
      risco(g, [[40, -54], [48, -51], [55, -54]], 2.4);
      oval(g, 28, -64, 5, 3.4, '#ec8890');
    },
  }),
});
// Porco Cofre: porcelana preta trincada, com a fenda acesa nas costas
bicho('porco', true, {
  e: 1.1,
  alto: 112,
  peso: 0.5,
  contorno: 8,
  pecas: [
    estaca('p0', -34, 0, 30, 9, S, 1),
    estaca('p1', 16, 0, 30, 9, S, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-52, -58], fn: (g) => { const l = Array.from({ length: 7 }, (_, i) => [-54 - i * 5, -58 + (i % 2 ? 8 : -8)]); cordao(g, l, 4.5, BREU.osso, 3); } },
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        // a moeda entalada
        ov(g, -7, -97, 13, 13, '#d9a83a', 3);
        dentroDe(g, [[-58, -48], [-52, -76], [-28, -94], [4, -96], [32, -80], [40, -52], [28, -26], [-10, -18], [-44, -26]], P, () => {
          forma(g, [[-70, -48], [-10, -34], [50, -50], [50, 0], [-70, 0]], S);
          oval(g, -34, -74, 10, 5, BREU.claro, -0.6);
        });
        // a fenda da moeda
        cordao(g, [[-22, -91], [8, -92]], 7, '#14060c', 0);
        cordao(g, [[-19, -91], [5, -92]], 3.6, BRASA, 0);
        rachadura(g, [[-46, -62], [-32, -54], [-36, -40], [-20, -32]], 3.4);
        rachadura(g, [[8, -78], [16, -62], [8, -50]], 3);
      },
    },
    estaca('p2', -22, 4, 28, 10, P, 0),
    estaca('p3', 28, 4, 28, 10, P, 1),
    {
      n: 'cabeca', papel: 'cabeca', pivo: [24, -60],
      fn: (g) => {
        for (const [x, k] of [[24, S], [52, P]]) pol(g, [[x - 9, -84], [x - 8, -110], [x + 12, -88]], k, 0);
        goela(g, [[32, -52], [80, -54], [72, -36], [42, -34]], 58, -44, 14, 7);
        bl(g, [[12, -54], [16, -80], [38, -92], [62, -84], [78, -68], [82, -52, 1], [54, -52], [30, -46]], P, 0);
        presas(g, 38, -52, 80, -53, 5, 9, 1);
        olhoBrasa(g, 50, -72, 9, 8, -0.2);
        ov(g, 80, -64, 8, 11, BREU.claro, 0);
        for (const x of [77, 83]) oval(g, x, -64, 1.8, 4, BRASA);
      },
    },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [28, -46], abre: 0.5, resto: 0.2, fn: (g) => { bl(g, [[22, -48], [48, -38], [76, -42, 1], [66, -26], [36, -24]], S, 0); pol(g, [[58, -38], [66, -62], [70, -40]], BREU.dente, 2); presas(g, 40, -39, 58, -38, 3, 8, -1); } },
  ],
});

// ---- galinha: gorda e branca, com crista de feltro
const crista = (g, x, y, cor, w = 2.8) => bl(g, [[x - 10, y + 8], [x - 12, y - 6], [x - 4, y - 1], [x, y - 11], [x + 6, y - 1], [x + 13, y - 5], [x + 11, y + 9]], cor, w);
bicho('galinha', false, {
  e: 0.7,
  alto: 94,
  anda: 'rapina',
  pecas: ave({
    c: { pena: '#fbf3e2', asa: '#e9d8ba', longe: '#d8c4a2', ponta: '#c9a878', peito: '#fffaf0', pe: '#e8a03c' },
    gorda: 8,
    rabo: (g) => bl(g, [[-16, -34], [-34, -40], [-50, -64, 1], [-38, -62], [-32, -74, 1], [-22, -58], [-10, -50]], '#e9d8ba', 3),
    cabeca: (g) => {
      crista(g, 20, -92, '#d8404c');
      dentroDe(g, [[2, -54], [3, -78], [18, -90], [35, -82], [38, -66], [30, -52]], '#fbf3e2', () => forma(g, [[0, -62], [40, -62], [36, -44], [0, -44]], '#efe0c4'), 3.2);
      bl(g, [[32, -64], [40, -62], [40, -50], [33, -48]], '#d8404c', 2.4);
      pol(g, [[36, -78], [54, -70], [36, -64]], '#f0a83c', 2.6);
      olhinho(g, 26, -74, 5);
    },
  }),
});
// Galinha Carretel: linha acesa enrolada no corpo e agulhas no lugar das penas
bicho('galinha', true, {
  e: 0.82,
  alto: 122,
  anda: 'pulo',
  pulo: 14,
  contorno: 8,
  pecas: [
    { n: 'p0', papel: 'perna', fase: 1, fn: (g) => { cordao(g, [[-10, -36], [-16, -18], [-8, -2]], 5, BREU.osso, 3); for (const d of [-12, 2, 14]) pol(g, [[-10, -6], [-8 + d, 2], [-6, -2]], BREU.osso, 2); } },
    { n: 'p1', papel: 'perna', fase: 0, fn: (g) => { cordao(g, [[12, -36], [6, -18], [16, -2]], 5, BREU.osso, 3); for (const d of [-12, 2, 14]) pol(g, [[14, -6], [16 + d, 2], [18, -2]], BREU.osso, 2); } },
    { n: 'rabo', papel: 'rabo', pivo: [-30, -56], fn: (g) => { for (const [x, y] of [[-72, -92], [-80, -70], [-78, -48]]) { cordao(g, [[-28, -58], [x, y]], 3.4, BREU.osso, 3); oval(g, x, y, 3.4, 3.4, BRASA); } } },
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        // o carretel: duas rodelas de madeira escura e a linha no meio
        bl(g, [[-34, -30], [-36, -76], [-26, -82], [-22, -52], [-24, -26]], P, 0);
        bl(g, [[24, -26], [22, -54], [28, -84], [38, -78], [36, -30]], P, 0);
        dentroDe(g, [[-26, -34], [-26, -74], [0, -80], [28, -74], [28, -34], [0, -28]], S, () => { for (let y = -74; y < -30; y += 9) { risco(g, [[-28, y], [0, y + 5], [30, y - 2]], 6, '#14060c'); risco(g, [[-28, y], [0, y + 5], [30, y - 2]], 3.6, BRASA); } });
      },
    },
    { n: 'asa', papel: 'corpo', fn: (g) => { bl(g, [[8, -66], [-8, -44], [-40, -34, 1], [-24, -50], [-46, -56, 1], [-20, -66]], P, 0); } },
    {
      n: 'cabeca', papel: 'cabeca', pivo: [20, -76],
      fn: (g) => {
        for (const [x, y] of [[14, -124], [26, -130], [38, -124]]) pol(g, [[x - 5, -100], [x, y], [x + 6, -100]], BREU.goela, 0);
        bl(g, [[8, -72], [8, -96], [26, -108], [44, -98], [48, -82], [36, -70]], P, 0);
        pol(g, [[42, -96], [84, -84], [44, -82]], BREU.osso, 3);
        olhoBrasa(g, 32, -91, 9, 8, -0.2);
      },
    },
    { n: 'bico', papel: 'mandibula', na: 'cabeca', pivo: [42, -82], abre: 0.6, resto: 0.15, fn: (g) => pol(g, [[40, -84], [74, -78], [42, -74]], BREU.dente, 2.6) },
  ],
});
