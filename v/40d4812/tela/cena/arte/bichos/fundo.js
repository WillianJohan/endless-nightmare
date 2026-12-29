// Os do cogumelal, das cinzas e das cavernas: caracol, besouro, urubu, escorpião, morcego, aranha e tatuzinho. Os três últimos têm
// um desenho só, já escuro: na caverna é sempre noite. Peça com `some` sai quando o bicho se fecha, e com `casca` só então aparece.
import { bicho } from './registro.js';
import { ave, dentroDe, olhinho, pesponto } from './moldes.js';
import { BRASA, BREU, K, bl, cordao, forma, goela, olhoBrasa, ov, oval, pol, pontos, presas, rachadura, risco } from './comum.js';

const { pano: P, sombra: S, dente: D } = BREU;

// ---- caracol: o casco é um novelo enrolado
const rosca = (g, x, y, r, cor, w) => {
  const l = [];
  for (let i = 0; i <= 26; i++) {
    const a = i * 0.52;
    const q = r * (1 - i / 29);
    l.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
  }
  risco(g, l, w, cor);
};
bicho('caracol', false, {
  e: 0.84,
  alto: 88,
  passada: 0,
  pecas: [
    {
      n: 'pe',
      papel: 'corpo',
      some: true,
      fn: (g) => dentroDe(g, [[-66, 0, 1], [-46, -12], [-10, -18], [26, -18], [44, -10], [42, 1, 1]], '#e6c69a', () => forma(g, [[-70, -5], [50, -6], [50, 6], [-70, 6]], '#c79c74'), 3.2),
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      some: true,
      pivo: [30, -14],
      fn: (g) => {
        for (const [x, u, v] of [[42, 38, -66], [54, 62, -62]]) {
          cordao(g, [[x, -38], [u, v]], 4.4, '#e6c69a', 2.6);
          olhinho(g, u, v - 4, 5.4);
        }
        dentroDe(g, [[20, 0, 1], [24, -24], [38, -44], [58, -42], [66, -26], [54, -8], [44, 1, 1]], '#e6c69a', () => forma(g, [[40, -20], [70, -26], [60, 4], [20, 4]], '#f3dcb8'), 3.2);
        risco(g, [[50, -20], [58, -18], [63, -23]], 2.4);
      },
    },
    {
      n: 'casco',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-46, -10], [-52, -40], [-34, -68], [-4, -76], [24, -60], [32, -32], [20, -8], [-14, -3]], '#7f6fc4', () => {
          forma(g, [[-60, -26], [-10, -14], [40, -30], [40, 6], [-60, 6]], '#5d4e9c');
          rosca(g, -10, -39, 30, '#f2c86a', 6);
        }, 3.6);
        for (const [x, y] of [[-34, -52], [14, -56], [22, -24]]) ov(g, x, y, 4, 4, '#9fe0ea', 1.8);
      },
    },
  ],
});
// ---- Caracol Fervente: o casco é um caldeirão rachado, com ácido borbulhando por cima
bicho('caracol', true, {
  e: 1.08,
  alto: 142,
  contorno: 8,
  peso: 0.7,
  passada: 0,
  pecas: [
    {
      n: 'pe',
      papel: 'corpo',
      fn: (g) => {
        bl(g, [[-90, 1, 1], [-58, -18], [0, -26], [50, -24], [74, 1, 1]], S, 0);
        for (let x = -62; x < 62; x += 20) pol(g, [[x - 8, -3], [x, 7], [x + 8, -3]], P, 0);
      },
    },
    {
      n: 'casco',
      papel: 'corpo',
      fn: (g) => {
        for (const [x, y, u, v] of [[-60, -52, -90, -66], [-54, -82, -80, -112], [-30, -104, -40, -138], [18, -100, 34, -130]]) pol(g, [[x - 9, y + 9], [u, v], [x + 12, y - 2]], S, 0);
        dentroDe(g, [[-64, -14], [-70, -58], [-46, -96], [-6, -110], [32, -90], [44, -50], [32, -14], [-16, -6]], P, () => forma(g, [[-90, -36], [0, -22], [60, -46], [60, 10], [-90, 10]], S));
        rosca(g, -12, -57, 40, '#14060c', 9);
        rosca(g, -12, -57, 40, BRASA, 4);
        rachadura(g, [[-46, -92], [-30, -84], [-34, -72]], 2.6);
      },
    },
    { n: 'bolhas', papel: 'infla', pivo: [-2, -108], fn: (g) => { for (const [x, y, r] of [[-20, -110, 9], [-2, -118, 12], [16, -108, 8]]) ov(g, x, y, r, r, BREU.acido, 2.6); } },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [40, -24],
      fn: (g) => {
        for (const [u, v, r] of [[52, -98, 9], [88, -90, 7]]) {
          cordao(g, [[62, -54], [(62 + u) / 2 + 6, (v - 54) / 2], [u, v]], 6, P, 0);
          olhoBrasa(g, u, v - 4, r, r);
        }
        goela(g, [[60, -46], [106, -46], [102, -16], [66, -12]], 78, -30, 14, 9);
        bl(g, [[30, -14], [36, -50], [60, -66], [92, -62], [110, -44, 1], [84, -40], [62, -34], [52, -8]], P, 0);
        presas(g, 66, -39, 108, -44, 4, 12, 1);
      },
    },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [50, -20], abre: 0.4, resto: 0.3, fn: (g) => (bl(g, [[44, -22], [70, -14], [104, -20], [92, -2], [50, 0]], S, 0), presas(g, 70, -14, 100, -19, 3, 9, -1)) },
  ],
});

// ---- besouro: a carapaça azul de brilho, com o chifre na testa
const patinha = (n, x, d, fase, cor) => ({ n, papel: 'perna', fase, pivo: [x, -12], fn: (g) => cordao(g, [[x, -13], [x + d, -11], [x + d * 1.5, 0]], 3.6, cor, 2.2) });
bicho('besouro', false, {
  e: 0.72,
  alto: 66,
  passada: 6,
  pecas: [
    patinha('p0', -22, -9, 0, '#2c2540'),
    patinha('p1', -2, 5, 1, '#2c2540'),
    patinha('p2', 18, 9, 0, '#2c2540'),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [24, -20],
      fn: (g) => {
        cordao(g, [[44, -30], [60, -40], [62, -58]], 6, '#3a3054', 2.6);
        cordao(g, [[56, -40], [70, -44]], 4, '#3a3054', 2.2);
        ov(g, 38, -20, 15, 13, '#3a3054', 3);
        olhinho(g, 42, -22, 5);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-42, -10], [-38, -34], [-14, -48], [14, -44], [30, -26], [28, -8], [-10, -4]], '#3f86c0', () => {
          forma(g, [[-60, -18], [40, -20], [40, 6], [-60, 6]], '#2b5f96');
          forma(g, [[-28, -40], [-8, -46], [6, -42], [-20, -32]], '#9fe0ea');
        }, 3.4);
        cordao(g, [[14, -44], [8, -26], [12, -6]], 2.6, K, 0);
        for (const [x, y] of [[-26, -22], [-10, -28], [-8, -14]]) ov(g, x, y, 3.6, 3.6, '#f2c86a', 1.6);
      },
    },
  ],
});

// ---- urubu: preto, corcunda, de pescoço pelado e gola de algodão
bicho('urubu', false, {
  e: 0.96,
  alto: 110,
  anda: 'rapina',
  pecas: ave({
    c: { pena: '#3d3844', asa: '#2f2b38', longe: '#25222e', ponta: '#8d8796', peito: '#4a4452', pe: '#a89a92' },
    gorda: 6,
    rabo: (g) => [['#25222e', 0], ['#3d3844', 5]].forEach(([cor, d]) => bl(g, [[-16, -32 + d], [-46, -20 + d], [-54 + d, -5 + d, 1], [-32, -10 + d], [-12, -18]], cor, 2.8)),
    cabeca: (g) => {
      cordao(g, [[14, -58], [30, -72], [32, -84]], 11, '#c98a8a', 3);
      for (const [x, y, r] of [[-2, -58, 9], [9, -62, 10], [21, -58, 9]]) ov(g, x, y, r, r * 0.9, '#efe9e2', 2.4);
      bl(g, [[20, -82], [22, -98], [38, -104], [52, -94], [50, -80], [34, -76]], '#c98a8a', 3.2);
      for (const y of [-74, -68]) risco(g, [[27, y], [35, y - 2]], 2, '#8f5a62');
      bl(g, [[48, -95], [66, -92], [72, -80], [67, -70, 1], [60, -80], [48, -82]], '#efe0c0', 2.6);
      olhinho(g, 38, -91, 4.8);
    },
  }),
});
// ---- Urubu Carniceiro: o pescoço em osso, a barriga aberta e a asa em farrapo
const farrapo = (g, cor) => {
  bl(g, [[14, -48], [12, -96], [-8, -142], [-26, -120, 1], [-40, -140], [-46, -108, 1], [-70, -116], [-62, -84, 1], [-82, -78], [-50, -56], [-10, -40]], cor, 0);
  pontos(g, [[2, -58], [-20, -112]], 5, 12);
  for (const [x, y] of [[-30, -92], [-44, -78]]) oval(g, x, y, 5, 8, BREU.goela, 0.4);
};
bicho('urubu', true, {
  e: 1.06,
  alto: 138,
  anda: 'rapina',
  contorno: 8,
  pecas: [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [2, -54], fn: (g) => (g.translate(14, 4), farrapo(g, S)) },
    { n: 'pes', papel: 'garra', fn: (g) => { for (const x of [-6, 12]) { cordao(g, [[x, -26], [x + 1, -5]], 5, BREU.osso, 2); for (const d of [-10, 0, 10]) pol(g, [[x - 2, -7], [x + d + 3, 2], [x + 5, -7]], D, 1.6); } } },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-26, -40], [-76, -36], [-34, -28]], [[-24, -32], [-64, -12], [-18, -22]]]) pol(g, l, S, 0);
        dentroDe(g, [[-38, -34], [-32, -72], [0, -86], [32, -68], [30, -34], [4, -18], [-22, -22]], P, () => forma(g, [[-50, -44], [40, -40], [40, 0], [-50, 0]], S));
        goela(g, [[2, -68], [22, -62], [22, -36], [6, -30], [-4, -46]], 10, -48, 8, 11);
        for (const y of [-60, -49, -38]) risco(g, [[-4, y], [24, y + 2]], 3.6, D);
      },
    },
    { n: 'fechada', papel: 'fechada', fn: (g) => bl(g, [[10, -64], [-2, -34], [-26, -18, 1], [-32, -30], [-54, -12, 1], [-48, -34], [-66, -26, 1], [-38, -56], [-18, -70]], S, 0) },
    { n: 'perto', papel: 'aberta', fase: 0, pivo: [2, -54], fn: (g) => farrapo(g, P) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [18, -74],
      fn: (g) => {
        for (const [x, y] of [[18, -78], [29, -84], [38, -93], [41, -105]]) ov(g, x, y, 7, 5.6, BREU.osso, 2.4);
        bl(g, [[28, -110], [32, -130], [52, -136], [68, -124], [66, -108], [46, -102]], P, 0);
        bl(g, [[62, -128], [90, -122], [98, -100], [90, -84, 1], [80, -104], [62, -108]], D, 2.8);
        olhoBrasa(g, 54, -121, 9, 7);
        for (const [x, y] of [[84, -86], [92, -74]]) ov(g, x, y, 4, 5.4, BREU.acido, 2);
      },
    },
  ],
});

// ---- escorpião: as pinças na frente e o ferrão em arco por cima
const perninhas = (cor, k = 1) => [[-24, -13, 0], [-10, -7, 1], [6, 6, 0], [20, 12, 1]].map(([x, d, fase], i) => ({
  n: `p${i}`, papel: 'perna', fase, pivo: [x * k, -14 * k], fn: (g) => cordao(g, [[x * k, -14 * k], [(x + d) * k, -20 * k], [(x + d * 1.9) * k, 0]], 4 * k, cor, 2.2),
}));
const pinca = (g, x, y, k, cor, w = 3) => {
  cordao(g, [[x - 26 * k, y + 8 * k], [x - 12 * k, y - 6 * k], [x, y]], 6 * k, cor, w && 2.4);
  bl(g, [[x - 5 * k, y + 6 * k], [x - 2 * k, y - 12 * k], [x + 16 * k, y - 17 * k], [x + 34 * k, y - 9 * k, 1], [x + 14 * k, y - 5 * k], [x + 12 * k, y, 1], [x + 32 * k, y + 5 * k, 1], [x + 12 * k, y + 12 * k]], cor, w);
};
bicho('escorpiao', false, {
  e: 0.88,
  alto: 86,
  passada: 5,
  pecas: [
    { n: 'garra0', papel: 'braco', fase: 1, pivo: [28, -18], fn: (g) => pinca(g, 52, -30, 0.85, '#8f4436') },
    ...perninhas('#8f4436'),
    {
      n: 'cauda',
      papel: 'rabo',
      pivo: [-30, -18],
      fn: (g) => {
        const l = [[-34, -20], [-52, -34], [-54, -56], [-38, -74], [-16, -78]];
        l.slice(0, -1).forEach(([x, y], i) => ov(g, x, y, 11 - i, 10 - i, i % 2 ? '#c4623f' : '#d97a4c', 2.8));
        ov(g, -20, -78, 9, 8, '#d97a4c', 2.8);
        bl(g, [[-14, -85], [4, -80], [10, -64, 1], [-2, -72], [-14, -72]], '#f2c86a', 2.4);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-42, -14], [-34, -30], [0, -36], [32, -28], [40, -14], [16, -5], [-24, -5]], '#d97a4c', () => {
          forma(g, [[-60, -15], [60, -16], [60, 4], [-60, 4]], '#a94c38');
          for (const x of [-26, -12, 2, 16]) risco(g, [[x, -40], [x + 4, -4]], 2.8, '#8f4436');
        }, 3.2);
        for (const x of [24, 34]) ov(g, x, -25, 3.8, 4.4, K, 0);
      },
    },
    { n: 'garra1', papel: 'braco', fase: 0, pivo: [22, -14], fn: (g) => pinca(g, 50, -14, 1, '#d97a4c') },
  ],
});
bicho('escorpiao', true, {
  e: 1.18,
  alto: 142,
  contorno: 8,
  peso: 0.5,
  passada: 9,
  pecas: [
    { n: 'garra0', papel: 'braco', fase: 1, pivo: [36, -30], fn: (g) => pinca(g, 74, -52, 1.15, S, 0) },
    ...perninhas(S, 1.45),
    {
      n: 'cauda',
      papel: 'rabo',
      pivo: [-42, -30],
      fn: (g) => {
        for (const [x, y, r] of [[-50, -34, 16], [-74, -54, 14.5], [-80, -82, 13], [-66, -106, 12], [-40, -120, 11]]) {
          oval(g, x, y, r + 2, r, P);
          oval(g, x, y + 1, r * 0.4, r * 0.32, BRASA);
        }
        // o ferrão é um alfinete de costura
        cordao(g, [[-34, -122], [6, -116], [34, -84]], 4, '#e6ecff', 2.4);
        ov(g, -30, -123, 11, 11, '#e6ecff', 2.6);
        olhoBrasa(g, -30, -123, 5, 5);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const x of [-38, -16, 6]) pol(g, [[x - 9, -42], [x - 8, -66], [x + 11, -44]], S, 0);
        dentroDe(g, [[-58, -20], [-48, -42], [0, -52], [44, -42], [60, -22], [24, -6], [-34, -6]], P, () => forma(g, [[-80, -20], [80, -24], [80, 6], [-80, 6]], S));
        for (const x of [-34, -14, 6]) rachadura(g, [[x, -46], [x + 6, -30], [x + 1, -14]], 2.6);
        for (const [x, y, r] of [[34, -36, 6], [48, -32, 5], [41, -25, 3.4]]) olhoBrasa(g, x, y, r, r);
        presas(g, 42, -16, 62, -19, 3, 10, 1);
      },
    },
    {
      n: 'garra1',
      papel: 'braco',
      fase: 0,
      pivo: [32, -22],
      fn: (g) => {
        pinca(g, 74, -24, 1.45, P, 0);
        rachadura(g, [[74, -34], [86, -40], [100, -42]], 2.4);
      },
    },
  ],
});

// ---- morcego: pendurado nas próprias asas, a orelha maior que a cara
const membrana = (g, s, cor, dentro) => {
  bl(g, [[s * 8, -52], [s * 30, -84], [s * 66, -92, 1], [s * 88, -58], [s * 92, -26, 1], [s * 72, -42], [s * 60, -18, 1], [s * 46, -36], [s * 30, -14, 1], [s * 10, -30]], cor, 0);
  for (const [x, y] of [[92, -28], [60, -20], [30, -17]]) risco(g, [[s * 62, -86], [s * x, y]], 2.6, dentro);
};
bicho('morcego', false, {
  e: 0.74,
  alto: 116,
  anda: 'voo',
  contorno: 7,
  pecas: [
    { n: 'asa0', papel: 'asa', fase: 0, pivo: [-8, -48], fn: (g) => membrana(g, -1, S, P) },
    { n: 'asa1', papel: 'asa', fase: 8, pivo: [8, -48], fn: (g) => membrana(g, 1, S, P) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const x of [-7, 7]) pol(g, [[x - 4, -20], [x, -4], [x + 5, -20]], BREU.osso, 1.6);
        dentroDe(g, [[-16, -30], [-18, -52], [0, -64], [18, -52], [16, -30], [0, -16]], P, () => forma(g, [[-30, -34], [30, -34], [30, 0], [-30, 0]], S));
        pontos(g, [[0, -46], [0, -20]], 4, 8);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [0, -56],
      fn: (g) => {
        for (const s of [-1, 1]) {
          bl(g, [[s * 4, -82], [s * 16, -118], [s * 32, -126, 1], [s * 28, -92], [s * 20, -76]], P, 0);
          bl(g, [[s * 11, -88], [s * 19, -108], [s * 27, -114, 1], [s * 22, -90]], BREU.goela, 0);
        }
        oval(g, 0, -74, 24, 20, BREU.claro);
        olhoBrasa(g, -10, -79, 6, 7);
        olhoBrasa(g, 11, -79, 6, 7);
      },
    },
    { n: 'boca', papel: 'boca', na: 'cabeca', solta: true, pivo: [0, -66], fn: (g) => (forma(g, [[-13, -69], [0, -66], [13, -69], [8, -57], [-8, -57]], BREU.goela), [-7, 7].forEach((x) => pol(g, [[x - 3.4, -68], [x, -56], [x + 3.4, -68]], D, 1.4))) },
  ],
});

// ---- aranha: o corpo é um carretel de linha, a cara cheia de olhos
const pernona = (n, x, u, v, w, fase, cor) => ({
  n, papel: 'perna', fase, pivo: [x, -36],
  fn: (g) => {
    cordao(g, [[x, -36], [u, v], [w, 0]], 6.4, cor, 0);
    oval(g, u, v, 5.4, 5.4, cor);
    pol(g, [[w - 4, -10], [w + (w > x ? 5 : -5), 3], [w + 4, -9]], D, 1.4);
  },
});
bicho('aranha', false, {
  e: 0.96,
  alto: 108,
  contorno: 8,
  peso: 0.3,
  passada: 9,
  pecas: [
    pernona('p0', -10, -52, -92, -84, 0, S),
    pernona('p1', 0, -20, -100, -40, 1, S),
    pernona('p2', 14, 40, -98, 62, 0, S),
    pernona('p3', 22, 66, -84, 96, 1, S),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-72, -38], [-66, -66], [-38, -80], [-10, -68], [-2, -42], [-18, -20], [-50, -18]], P, () => {
          forma(g, [[-90, -40], [10, -36], [10, 0], [-90, 0]], S);
          for (let i = 0; i < 5; i++) risco(g, [[-66 + i * 12, -84], [-62 + i * 13, -48], [-66 + i * 12, -14]], 3, i % 2 ? '#b9ad9c' : BREU.claro);
        });
        // a ampulheta acesa
        pol(g, [[-48, -64], [-28, -64], [-38, -50]], BRASA, 0);
        pol(g, [[-48, -36], [-28, -36], [-38, -50]], BRASA, 0);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [0, -40],
      fn: (g) => {
        oval(g, 16, -38, 25, 21, P);
        for (const [x, y, r] of [[14, -46, 6.4], [29, -44, 7], [21, -56, 3.6], [33, -55, 3.4], [6, -53, 3]]) olhoBrasa(g, x, y, r, r);
        for (const [x, d] of [[20, -2], [33, 3]]) bl(g, [[x - 6, -28], [x + 5, -29], [x + 5 + d, -16], [x + d, -5, 1], [x - 5 + d, -16]], D, 2);
      },
    },
    pernona('p4', -12, -66, -64, -104, 1, P),
    pernona('p5', -2, -34, -84, -56, 0, P),
    pernona('p6', 12, 52, -84, 78, 1, P),
    pernona('p7', 20, 74, -62, 112, 0, P),
  ],
});

// ---- tatuzinho: placas de feltro, e a bolinha em que se fecha
bicho('tatuzinho', false, {
  e: 0.78,
  alto: 56,
  passada: 5,
  pecas: [
    ...[-26, -12, 2, 16].map((x, i) => ({ n: `p${i}`, papel: 'perna', some: true, fase: i, pivo: [x, -8], fn: (g) => cordao(g, [[x, -9], [x + 3, 0]], 4, '#4d5268', 2) })),
    {
      n: 'cabeca',
      papel: 'cabeca',
      some: true,
      pivo: [26, -14],
      fn: (g) => {
        for (const [u, v] of [[56, -34], [62, -22]]) cordao(g, [[40, -18], [u, v]], 2.6, '#4d5268', 1.8);
        ov(g, 36, -15, 12, 11, '#8a90a8', 2.8);
        ov(g, 40, -17, 4.4, 5, '#ffe590', 1.8);
        oval(g, 41, -17, 1.8, 3, K);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      some: true,
      fn: (g) => {
        dentroDe(g, [[-44, -4, 1], [-40, -26], [-18, -40], [12, -38], [32, -22], [34, -4, 1]], '#737993', () => {
          forma(g, [[-60, -14], [50, -15], [50, 6], [-60, 6]], '#545a72');
          for (const x of [-30, -16, -2, 12, 24]) risco(g, [[x + 2, -44], [x - 4, -22], [x, 0]], 3, '#353a50');
        }, 3.2);
        pesponto(g, [[-32, -28], [16, -33]], '#c4c8da', 9, 3);
      },
    },
    {
      n: 'bola',
      papel: 'corpo',
      casca: true,
      fn: (g) => {
        dentroDe(g, [[-28, -26], [-20, -48], [0, -56], [20, -48], [28, -26], [18, -5], [0, 0], [-18, -5]], '#737993', () => {
          forma(g, [[-40, -20], [40, -22], [40, 10], [-40, 10]], '#545a72');
          for (const a of [-2.5, -1.9, -1.3, -0.7]) risco(g, [[-10, -12], [-10 + Math.cos(a) * 60, -12 + Math.sin(a) * 60]], 3, '#353a50');
        }, 3.4);
        pesponto(g, [[-18, -38], [8, -48]], '#c4c8da', 8, 3);
      },
    },
  ],
});
