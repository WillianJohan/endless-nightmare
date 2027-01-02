// Os animais da terra virados do avesso: Galhada, Javali Rachado, Urso do Avesso, Raposa Espectral, Revoada, Rato de Alfinete e
// Gavião de Arame. O desenho de dia de cada um está em mata.js, caca.js e ceu.js; o traço da noite, em comum.js.
import { bicho } from './registro.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas, goela, pontos, bl, pol, cordao, risco, oval, forma } from './comum.js';
import { dentroDe } from '../traco.js';

const { pano: P, sombra: S, claro: C, osso: O, dente: D } = BREU;

// perna grossa, com garras se pedir
const toco = (n, x, h, w, cor, fase, garras = 0) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => {
    bl(g, [[x - w * 0.5, -h, 1], [x - w * 0.55, -9], [x - w * 0.7, 0, 1], [x + w * 0.8, 0, 1], [x + w * 0.55, -10], [x + w * 0.5, -h, 1]], cor, 0);
    for (let i = 0; i < garras; i++) {
      const q = x - w * 0.3 + (i * w * 1.05) / (garras - 1);
      pol(g, [[q - 5, -1], [q + 4, -12], [q + 8, 3]], D, 1.6);
    }
  },
});
// canela fina de joelho virado para trás, terminada em ponta
const canela = (n, x, h, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => bl(g, [[x - 9, -h, 1], [x - 15, -h * 0.5], [x - 5, -h * 0.34], [x - 8, 0, 1], [x + 1, -7, 1], [x + 9, 0, 1], [x + 4, -h * 0.36], [x - 3, -h * 0.54], [x + 10, -h, 1]], cor, 0),
});

// ---- Galhada: cervo seco e corcunda, o peito aberto em costelas e os galhos feito duas mãos de garra
const mao = (g, x, y, s, cor) => {
  risco(g, [[x, y + 6], [x + s * 20, y - 24], [x + s * 22, y - 50]], 17, cor);
  risco(g, [[x + s * 14, y - 18], [x + s * 46, y - 34], [x + s * 52, y - 74]], 12, cor);
  risco(g, [[x + s * 20, y - 42], [x + s * 36, y - 64], [x + s * 28, y - 100]], 12, cor);
  risco(g, [[x + s * 20, y - 40], [x + s * 10, y - 62], [x + s * 4, y - 92]], 11, cor);
  risco(g, [[x + s * 48, y - 48], [x + s * 53, y - 72]], 3.4, BRASA);
  risco(g, [[x + s * 34, y - 70], [x + s * 28, y - 97]], 3.4, BRASA);
  risco(g, [[x + s * 10, y - 64], [x + s * 4, y - 89]], 3.4, BRASA);
};
bicho('cervo', true, {
  alto: 216,
  contorno: 8,
  peso: 0.2,
  passada: 9,
  pecas: [
    canela('p0', -36, 66, S, 1),
    canela('p1', 20, 68, S, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-52, -80], fn: (g) => pol(g, [[-48, -90], [-74, -92], [-64, -80], [-80, -66], [-58, -70], [-48, -66]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-48, -92], [-64, -122], [-28, -106]], [[-28, -106], [-34, -142], [-4, -120]], [[-4, -120], [2, -152], [24, -116]]]) pol(g, l, S, 0);
        dentroDe(g, [[-50, -58], [-58, -80], [-38, -104], [-6, -124], [28, -118], [48, -92], [42, -58], [18, -46], [-8, -68], [-30, -56]], P, () =>
          forma(g, [[-80, -72], [-34, -72], [-6, -78], [20, -56], [60, -60], [40, -30], [-80, -30]], S));
        bl(g, [[-8, -88], [10, -106], [34, -98], [38, -72], [20, -56], [0, -72]], BREU.goela, 3);
        oval(g, 17, -80, 13, 16, BRASA);
        for (const y of [-96, -82, -68]) risco(g, [[-6 + (y + 96) * 0.25, y + 4], [16, y - 3], [37, y + 5]], 5, D);
        pontos(g, [[-46, -80], [-20, -100]], 5, 11);
      },
    },
    canela('p2', -24, 66, P, 0),
    canela('p3', 34, 68, P, 1),
    { n: 'galho0', na: 'cabeca', fn: (g) => mao(g, 46, -132, -1, S) },
    { n: 'galho1', na: 'cabeca', fn: (g) => mao(g, 66, -134, 1, C) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [30, -96],
      fn: (g) => {
        bl(g, [[14, -92], [20, -118], [44, -128], [60, -108], [46, -84], [30, -76]], P, 0);
        goela(g, [[52, -100], [118, -100], [110, -80], [74, -78], [52, -88]], 72, -91, 16, 7);
        bl(g, [[34, -118], [20, -132, 1], [40, -130], [58, -144], [80, -136], [104, -118], [124, -110, 1], [122, -98], [92, -99], [56, -94], [38, -104]], P, 0);
        presas(g, 70, -99, 120, -101, 5, 11, 1);
        olhoBrasa(g, 66, -120, 11, 8.5, 0.35);
        olhoBrasa(g, 90, -118, 6, 5, 0.35);
        pol(g, [[50, -136], [80, -122], [82, -131], [58, -144]], P, 0);
        rachadura(g, [[40, -122], [50, -112], [44, -102]], 2.6);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [50, -92],
      abre: 0.6,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[46, -94], [76, -86], [112, -93], [114, -84], [88, -74], [60, -74], [46, -82]], S, 0);
        presas(g, 78, -87, 110, -92, 4, 9, -1);
      },
    },
  ],
});

// ---- Javali Rachado: um bloco de pedra e pano, mais alto na frente, rachado em brasa, com as presas maiores que a cara
bicho('javali', true, {
  e: 1.08,
  alto: 138,
  contorno: 8,
  peso: 0.9,
  passada: 7,
  pecas: [
    toco('p0', -42, 32, 21, S, 1),
    toco('p1', 18, 34, 22, S, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-60, -56], fn: (g) => pol(g, [[-56, -64], [-80, -74], [-74, -62], [-88, -52], [-58, -52]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const [x, y, h] of [[-48, -74, 22], [-32, -86, 28], [-14, -98, 30], [6, -106, 32], [26, -104, 26]]) pol(g, [[x - 10, y + 10], [x - 9, y - h], [x + 14, y + 2]], S, 0);
        dentroDe(g, [[-60, -22], [-68, -52], [-48, -78], [-10, -104], [30, -106], [56, -78], [52, -32], [22, -16], [-30, -14]], P, () =>
          forma(g, [[-90, -40], [-40, -36], [0, -24], [70, -34], [60, 10], [-90, 10]], S));
        // as placas se soltando, com a brasa por baixo
        rachadura(g, [[-46, -76], [-34, -60], [-42, -46], [-24, -34], [-28, -20]], 5.5);
        rachadura(g, [[-34, -60], [-12, -64], [-2, -52]], 4);
        rachadura(g, [[4, -102], [-2, -84], [12, -72], [4, -52], [14, -38]], 5.5);
        rachadura(g, [[-2, -84], [-20, -84]], 3.4);
      },
    },
    toco('p2', -28, 34, 22, P, 0),
    toco('p3', 34, 36, 23, P, 1),
    { n: 'orelha', papel: 'orelha', na: 'cabeca', fase: 0, pivo: [36, -84], fn: (g) => pol(g, [[26, -78], [12, -108], [28, -100], [34, -112], [50, -84]], S, 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [26, -56],
      fn: (g) => {
        goela(g, [[40, -46], [104, -48], [98, -22], [64, -14], [42, -26]], 66, -34, 20, 10);
        bl(g, [[20, -48], [22, -78], [46, -92], [72, -84], [90, -70], [108, -70, 1], [114, -52], [104, -40, 1], [76, -42], [44, -36]], P, 0);
        presas(g, 56, -42, 96, -42, 4, 11, 1);
        olhoBrasa(g, 58, -68, 11, 7.5, 0.3);
        olhoBrasa(g, 82, -67, 6, 4.8, 0.2);
        pol(g, [[40, -86], [74, -70], [76, -80], [50, -94]], P, 0);
        for (const y of [-61, -51]) oval(g, 106, y, 3.4, 3, BRASA);
        rachadura(g, [[30, -78], [38, -66], [30, -54]], 3);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [38, -36],
      abre: 0.42,
      resto: 0.25,
      fn: (g) => {
        bl(g, [[34, -38], [60, -26], [98, -32], [102, -20], [78, -8], [48, -10], [34, -22]], S, 0);
        // a de trás quebrada, a da frente inteira
        pol(g, [[64, -22], [66, -44], [72, -50], [76, -42], [80, -46], [80, -22]], D, 2.4);
        bl(g, [[82, -16], [94, -34], [98, -62], [90, -94, 1], [114, -68], [114, -36], [100, -16]], D, 2.8);
      },
    },
  ],
});

// ---- Urso do Avesso: ombros enormes, cabeça pequena e baixa, e a barriga descosturada que virou outra boca
bicho('urso', true, {
  e: 1.16,
  alto: 196,
  contorno: 8,
  peso: 1,
  passada: 7,
  pecas: [
    toco('p0', -40, 44, 32, S, 1),
    toco('p1', 22, 46, 30, S, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-66, -112], [-96, -138], [-52, -134]], [[-52, -138], [-70, -180], [-22, -156]], [[-22, -156], [-22, -200], [14, -158]]]) pol(g, l, S, 0);
        dentroDe(g, [[-54, -26], [-70, -76], [-68, -122], [-30, -158], [22, -162], [60, -134], [66, -80], [48, -26], [0, -14]], P, () =>
          forma(g, [[-100, -70], [-58, -62], [-44, -20], [10, -6], [80, -30], [70, 20], [-100, 20]], S));
        rachadura(g, [[-56, -122], [-40, -112], [-48, -98], [-30, -88]], 4);
        pontos(g, [[-30, -146], [-8, -122]], 6, 12);
      },
    },
    {
      n: 'barriga',
      papel: 'infla',
      pivo: [2, -62],
      solta: true,
      fn: (g) => {
        const l = [[-46, -66, 1], [-24, -88], [6, -92], [34, -84], [52, -62, 1], [32, -38], [2, -32], [-28, -42]];
        goela(g, l, 3, -61, 32, 15);
        bl(g, l, null, 4);
        presas(g, -38, -74, 44, -76, 7, 21, 1);
        presas(g, -34, -46, 42, -48, 6, 18, -1);
      },
    },
    toco('p2', -32, 34, 34, P, 0, 3),
    toco('p3', 44, 40, 34, P, 1, 3),
    { n: 'orelha0', papel: 'orelha', na: 'cabeca', fase: 0, pivo: [24, -152], fn: (g) => bl(g, [[12, -146], [4, -170], [20, -180], [26, -168, 1], [36, -174, 1], [38, -150]], S, 0) },
    { n: 'orelha1', papel: 'orelha', na: 'cabeca', fase: 1, pivo: [62, -154], fn: (g) => bl(g, [[50, -152], [54, -178], [72, -180], [80, -160], [72, -146]], P, 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [28, -124],
      fn: (g) => {
        goela(g, [[38, -118], [104, -120], [98, -90], [64, -82], [40, -94]], 64, -104, 20, 10);
        bl(g, [[10, -118], [10, -146], [34, -164], [66, -162], [84, -146], [106, -142, 1], [114, -126], [102, -114], [72, -114], [38, -106]], C, 0);
        presas(g, 54, -115, 106, -117, 5, 15, 1);
        olhoBrasa(g, 50, -138, 11, 9, 0.25);
        olhoBrasa(g, 78, -139, 6.5, 5.5, 0.2);
        pol(g, [[32, -154], [68, -139], [70, -149], [42, -164]], C, 0);
        oval(g, 107, -134, 7, 6, '#14060c');
        rachadura(g, [[20, -148], [30, -136], [22, -122]], 3);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [36, -108],
      abre: 0.55,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[30, -110], [60, -96], [98, -104], [104, -92], [80, -78], [48, -78], [30, -92]], S, 0);
        presas(g, 62, -97, 98, -103, 4, 13, -1);
      },
    },
  ],
});

// ---- Raposa Espectral: comprida e sem patas, desfeita em fiapos, com três caudas de ponta acesa
const cauda = (n, l, ponta, cor, fase) => ({
  n,
  papel: 'rabo',
  fase,
  pivo: [-34, -48],
  fn: (g) => {
    bl(g, l, cor, 0);
    forma(g, ponta, BRASA);
  },
});
const fiapo = (n, x, y, h, cor) => ({
  n,
  papel: 'rabo',
  pivo: [x, y],
  fn: (g) => {
    pol(g, [[x - 11, y - 8], [x + 11, y - 8], [x + 6, y + h * 0.5], [x + 1, y + h * 0.4], [x - 9, y + h], [x - 8, y + h * 0.45]], cor, 0);
    risco(g, [[x - 2, y + h * 0.2], [x - 7, y + h * 0.85]], 2.6, BRASA);
  },
});
bicho('raposa', true, {
  alto: 150,
  contorno: 7,
  pecas: [
    cauda('rabo0', [[-30, -40], [-60, -30], [-92, -36], [-116, -22, 1], [-98, -50], [-62, -54], [-32, -56]], [[-90, -39], [-108, -28, 1], [-97, -46], [-80, -48]], S),
    cauda('rabo1', [[-30, -46], [-58, -48], [-88, -72], [-118, -76, 1], [-92, -90], [-58, -74], [-30, -60]], [[-86, -76], [-108, -77, 1], [-90, -85], [-74, -78]], S),
    cauda('rabo2', [[-28, -48], [-52, -66], [-66, -98], [-88, -122, 1], [-54, -112], [-40, -82], [-20, -62]], [[-62, -99], [-78, -115, 1], [-57, -107], [-50, -92]], P),
    fiapo('f0', -30, -32, 34, S),
    fiapo('f1', 8, -28, 32, S),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-42, -36], [-40, -58], [-10, -70], [24, -76], [44, -60], [36, -34], [6, -26], [-20, -26]], P, () =>
          forma(g, [[-60, -38], [-20, -40], [14, -36], [50, -46], [40, -6], [-60, -6]], S));
        for (const x of [-18, -4, 10]) rachadura(g, [[x, -64], [x + 6, -54], [x - 1, -40]], 3.4);
      },
    },
    fiapo('f2', -14, -30, 26, P),
    fiapo('f3', 26, -34, 38, P),
    { n: 'orelha0', papel: 'orelha', na: 'cabeca', fase: 0, pivo: [22, -96], fn: (g) => (pol(g, [[8, -88], [-8, -140], [10, -124], [16, -132], [32, -100]], S, 0), risco(g, [[-3, -130], [16, -100]], 3, BRASA)) },
    { n: 'orelha1', papel: 'orelha', na: 'cabeca', fase: 1, pivo: [48, -102], fn: (g) => (bl(g, [[34, -102], [44, -150, 1], [62, -100]], P, 0), risco(g, [[45, -140], [48, -108]], 3, BRASA)) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [22, -66],
      fn: (g) => {
        goela(g, [[26, -66], [108, -74], [98, -54], [62, -46], [30, -52]], 52, -60, 20, 7);
        bl(g, [[2, -60, 1], [6, -92], [30, -108], [56, -104], [80, -86], [116, -80, 1], [112, -70], [74, -67], [36, -62], [16, -50, 1]], P, 0);
        presas(g, 44, -65, 108, -73, 7, 10, 1);
        // olhos de fenda, compridos
        olhoBrasa(g, 42, -86, 15, 5.5, 0.32);
        olhoBrasa(g, 72, -83, 7, 3.6, 0.3);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [26, -58],
      abre: 0.55,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[22, -60], [56, -54], [102, -66, 1], [96, -54], [62, -42], [28, -44]], S, 0);
        presas(g, 54, -54, 98, -64, 5, 8, -1);
      },
    },
  ],
});

// ---- Revoada: um bando de corvos rasgados que voa junto, todos gritando
const corvo = (n, x, y, k, fase, cor) => {
  const no = (fn) => (g) => {
    g.translate(x, y);
    g.scale(k, k);
    fn(g);
  };
  return [
    {
      n: `corpo${n}`,
      papel: 'voa',
      fase,
      fn: no((g) => {
        pol(g, [[-20, -44], [-60, -40], [-46, -32], [-64, -20], [-42, -20], [-18, -22]], S, 0);
        for (const l of [[[2, -64], [-14, -82], [14, -72]], [[8, -70], [6, -94], [26, -70]]]) pol(g, l, S, 0);
        bl(g, [[-30, -32], [-14, -54], [4, -66], [22, -72], [36, -60], [30, -44], [16, -24], [-8, -16]], cor, 0);
        pol(g, [[22, -60], [60, -58], [50, -38], [20, -46]], BRASA, 0);
        pol(g, [[24, -70], [48, -70], [72, -56], [50, -58], [26, -56]], D, 2.4);
        olhoBrasa(g, 20, -60, 7, 7);
        rachadura(g, [[-12, -46], [-4, -36], [-12, -26]], 3);
      }),
    },
    {
      n: `bico${n}`,
      papel: 'mandibula',
      na: `corpo${n}`,
      pivo: [x + 20 * k, y - 48 * k],
      abre: 0.45,
      resto: 0.35,
      fn: no((g) => pol(g, [[18, -52], [42, -48], [60, -44], [38, -38], [18, -42]], D, 2.4)),
    },
    {
      n: `asa${n}`,
      papel: 'asa',
      fase,
      pivo: [x - 2 * k, y - 44 * k],
      fn: no((g) => {
        pol(g, [[10, -46], [-4, -82], [-26, -104], [-24, -88], [-46, -96], [-38, -78], [-60, -74], [-42, -60], [-54, -48], [-20, -36]], S, 0);
        risco(g, [[-2, -52], [-18, -84]], 2.6, BRASA);
        risco(g, [[-10, -50], [-36, -72]], 2.6, BRASA);
      }),
    },
  ];
};
bicho('corvo', true, {
  alto: 160,
  anda: 'voo',
  sombra: 1.4,
  contorno: 7,
  pecas: [
    ...corvo(0, -40, -96, 0.66, 0, P), ...corvo(1, 44, -76, 0.52, 2, P), ...corvo(3, 40, 6, 0.6, 1, P), ...corvo(4, -60, -18, 0.48, 3, P),
    ...corvo(2, -6, -34, 0.88, 4, C),
  ],
});

// ---- Rato de Alfinete: a corcunda é uma almofada, com alfinetes de cabeça acesa; a cauda é agulha e linha
const alfinetes = (n, l, fase) => ({
  n,
  papel: 'orelha',
  fase,
  pivo: [-10, -34],
  fn: (g) => {
    for (const [x, y, dx, dy, r] of l) {
      cordao(g, [[x, y], [x + dx, y + dy]], 5, O, 2);
      olhoBrasa(g, x + dx, y + dy, r, r);
    }
  },
});
bicho('rato', true, {
  e: 0.95,
  alto: 100,
  contorno: 7,
  passada: 7,
  pecas: [
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-34, -14],
      fn: (g) => {
        risco(g, [[-30, -12], [-52, -4], [-74, -8], [-86, -22]], 5, BRASA);
        pol(g, [[-80, -16], [-91, -18], [-104, -62]], D, 0);
      },
    },
    toco('p0', -22, 14, 13, S, 1),
    toco('p1', 12, 14, 13, S, 0),
    alfinetes('alf0', [[-32, -34, -20, -20, 6], [-12, -48, -6, -34, 7], [10, -46, 12, -28, 6]], 0),
    alfinetes('alf1', [[-24, -42, -14, -32, 6], [0, -50, 4, -40, 7.5], [-38, -22, -22, -8, 5]], 1),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-38, -8], [-46, -30], [-28, -54], [2, -58], [26, -40], [30, -12], [10, -4], [-20, -4]], P, () =>
          forma(g, [[-60, -20], [-20, -18], [10, -10], [40, -20], [30, 10], [-60, 10]], S));
        pontos(g, [[-36, -36], [-18, -30], [4, -40]], 5, 10);
      },
    },
    toco('p2', -12, 12, 13, P, 0),
    toco('p3', 22, 12, 13, P, 1),
    { n: 'orelha', papel: 'orelha', na: 'cabeca', fase: 0, pivo: [16, -40], fn: (g) => (bl(g, [[8, -36], [-4, -54], [8, -66], [16, -56, 1], [26, -64, 1], [28, -40]], S, 0), oval(g, 12, -50, 4.4, 5.5, BRASA)) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [12, -26],
      fn: (g) => {
        goela(g, [[24, -22], [68, -24], [60, -8], [38, -4], [24, -10]], 40, -14, 13, 6);
        bl(g, [[4, -20], [8, -42], [28, -50], [48, -42], [74, -28, 1], [70, -18], [46, -19], [20, -14]], P, 0);
        for (const x of [56, 63]) pol(g, [[x - 4, -20], [x - 1, -5], [x + 4, -21]], D, 1.6);
        presas(g, 30, -19, 52, -20, 3, 8, 1);
        olhoBrasa(g, 32, -34, 8.5, 7.5);
        olhoBrasa(g, 51, -32, 4.6, 4);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [22, -14],
      abre: 0.55,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[18, -16], [36, -9], [60, -13], [58, -5], [40, 0], [20, -4]], S, 0);
        presas(g, 36, -9, 58, -12, 3, 7, -1);
      },
    },
  ],
});

// ---- Gavião de Arame: a asa é só a armação, com trapos presos nela
const PONTAS = [[-8, -172], [-50, -160], [-82, -128], [-92, -88]];
const armacao = (g, trapo, fio) => {
  // os trapos primeiro, o arame por cima
  pol(g, [[2, -60], [-12, -108], [-36, -128], [-32, -106], [-52, -104], [-40, -88], [-50, -76], [-14, -54]], trapo, 0);
  pol(g, [[-62, -138], [-84, -122], [-74, -112], [-90, -92], [-66, -98], [-58, -116]], trapo, 0);
  pol(g, [[-10, -166], [-30, -160], [-24, -146], [-34, -136], [-12, -142]], trapo, 0);
  for (const [x, y] of PONTAS) risco(g, [[8, -48], [(x + 8) / 2 + 8, (y - 48) / 2 - 8], [x, y]], fio === BRASA ? 3.6 : 6, fio);
  risco(g, PONTAS.map(([x, y]) => [8 + (x - 8) * 0.8, -48 + (y + 48) * 0.8]), 4.5, O);
};
bicho('gaviao', true, {
  alto: 118,
  anda: 'rapina',
  contorno: 5,
  pecas: [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -54], fn: (g) => (g.translate(14, 4), armacao(g, S, O)) },
    {
      n: 'pes',
      papel: 'garra',
      fn: (g) => {
        for (const x of [-6, 12]) {
          risco(g, [[x, -28], [x + 3, -8]], 9, S);
          for (const d of [-9, 1, 11]) pol(g, [[x - 2 + d * 0.4, -12], [x + 6 + d * 0.4, -10], [x + 3 + d, 4]], D, 1.6);
        }
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        pol(g, [[-20, -50], [-62, -44], [-50, -36], [-70, -24], [-48, -26], [-52, -12], [-18, -26]], S, 0);
        dentroDe(g, [[-34, -36], [-24, -62], [6, -76], [32, -62], [28, -34], [2, -18], [-20, -22]], P, () =>
          forma(g, [[-50, -40], [-8, -38], [40, -46], [30, -6], [-40, -6]], S));
        // o peito vazado, com a brasa atrás do arame
        bl(g, [[-4, -56], [14, -62], [24, -48], [14, -32], [-2, -36]], BREU.goela, 2.6);
        oval(g, 10, -47, 9, 9, BRASA);
        for (const x of [2, 10, 18]) risco(g, [[x, -60], [x + 1, -33]], 3.4, O);
      },
    },
    {
      n: 'fechada',
      papel: 'fechada',
      fn: (g) => {
        pol(g, [[2, -64], [-18, -66], [-44, -46], [-78, -32], [-52, -32], [-58, -18], [-30, -26], [-24, -16], [-4, -34]], S, 0);
        for (const l of [[[0, -60], [-34, -44], [-76, -32]], [[-2, -54], [-28, -36], [-56, -20]], [[-4, -46], [-24, -20]]]) risco(g, l, 5, O);
        rachadura(g, [[-12, -58], [-24, -50], [-34, -50]], 2.6);
      },
    },
    { n: 'perto', papel: 'aberta', fase: 0, pivo: [2, -54], fn: (g) => armacao(g, P, BRASA) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [18, -68],
      fn: (g) => {
        for (const l of [[[12, -92], [-12, -108], [18, -106]], [[18, -102], [6, -126], [36, -108]]]) pol(g, l, S, 0);
        pol(g, [[38, -86], [66, -82], [58, -64], [36, -68]], BRASA, 0);
        bl(g, [[4, -66], [6, -94], [28, -110], [50, -102], [54, -84], [40, -66], [20, -58]], P, 0);
        bl(g, [[44, -102], [66, -98], [80, -80], [78, -62, 1], [66, -78], [44, -82]], D, 2.6);
        olhoBrasa(g, 32, -90, 11, 9.5, 0.2);
        pol(g, [[14, -106], [48, -92], [48, -101], [26, -114]], P, 0);
      },
    },
    { n: 'bico', papel: 'mandibula', na: 'cabeca', pivo: [38, -70], abre: 0.5, resto: 0.3, fn: (g) => bl(g, [[34, -74], [52, -72], [66, -66, 1], [50, -60], [34, -62]], D, 2.6) },
  ],
});
