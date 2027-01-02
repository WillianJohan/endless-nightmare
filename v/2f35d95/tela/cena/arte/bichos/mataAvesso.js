// Os sete bichos da mata do avesso: Alce Candelabro, Cachorro Descosturado, Gato de Garra, Texugo Cavador, Macaco Marionete, Cobra
// de Linha e Ouriço Alfineteiro. Cada um tem silhueta própria, em breu, com a cara em brasa. O desenho do dia está em bosque.js.
import { bicho } from './registro.js';
import { BRASA, BREU, QUENTE, olhoBrasa, rachadura, presas, goela, pontos, bl, pol, cordao, risco, oval, forma } from './comum.js';
import { dentroDe } from '../traco.js';

const { pano: P, sombra: S, claro: C, osso: O, dente: D } = BREU;

// perna fina de joelho torto, com o pé no chão; `garra` põe unhas
const perna = (n, x, h, w, cor, fase, { garra = 0, joelho = 7 } = {}) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -h],
  fn: (g) => {
    bl(
      g,
      [[x - w, -h - 8, 1], [x - w * 0.5 - joelho, -h * 0.5], [x - w * 0.4, -10], [x - w * 0.6, 2, 1], [x + w * 1.3, 2, 1], [x + w * 0.5, -10],
        [x + w * 0.5 - joelho, -h * 0.5], [x + w, -h - 8, 1]],
      cor,
      0,
    );
    for (let i = 0; i < garra; i++) {
      const u = x - w * 0.1 + i * 9;
      pol(g, [[u - 4, 2], [u + 3, -9], [u + 6, 3]], D, 1.6);
    }
  },
});
// fiapo solto pendurado
const fiapo = (g, x, y, h, cor = S) => cordao(g, [[x, y], [x - 4, y + h * 0.5], [x + 3, y + h]], 4, cor, 0);

// ---- Alce Candelabro: a corcova lá em cima, a caveira baixa e a galhada em braços de castiçal, com as velas acesas
const vela = (g, x, y) => {
  pol(g, [[x - 6, y + 20], [x - 5, y], [x + 6, y + 2], [x + 6, y + 20]], O, 2);
  pol(g, [[x - 11, y + 19], [x + 11, y + 19], [x + 6, y + 27], [x - 6, y + 27]], S, 2);
  bl(g, [[x - 7, y - 4], [x - 5, y - 16], [x + 2, y - 32, 1], [x + 8, y - 13], [x + 5, y - 1]], BRASA, 2.4);
  oval(g, x + 1, y - 8, 3, 6, QUENTE);
};
const castical = (n, s, x, y, pontas) => ({
  n,
  papel: 'corpo', // preso firme na cabeça
  na: 'cabeca',
  fn: (g) => {
    for (const [px, py] of pontas) cordao(g, [[x, y], [x + s * 14, y - 26], [(x + px) / 2 + s * 10, y - 28], [px, py + 48], [px, py + 24]], 11, s < 0 ? S : P, 0);
    pol(g, [[x + s * 20, y - 24], [x + s * 32, y - 2], [x + s * 34, y - 30]], s < 0 ? S : P, 0);
    for (const [px, py] of pontas) vela(g, px, py);
  },
});
bicho('alce', true, {
  e: 0.92,
  alto: 262,
  contorno: 8,
  peso: 0.8,
  passada: 9,
  pecas: [
    perna('p0', -46, 74, 12, S, 1, { joelho: -9 }),
    perna('p1', 14, 88, 12, S, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-66, -96], fn: (g) => pol(g, [[-62, -108], [-88, -98], [-78, -90], [-92, -70], [-60, -86]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-34, -118], [-48, -146], [-12, -136]], [[-10, -138], [-20, -174], [16, -154]], [[14, -154], [14, -186], [40, -150]]]) pol(g, l, S, 0);
        for (const [x, h] of [[-34, 26], [-16, 18], [2, 30], [20, 20]]) fiapo(g, x, -68, h);
        dentroDe(g, [[-70, -70], [-70, -102], [-40, -120], [-6, -146], [30, -156], [60, -132], [58, -92], [22, -70], [-30, -62]], P, () =>
          forma(g, [[-100, -84], [-30, -80], [20, -92], [70, -104], [70, -40], [-100, -40]], S));
        rachadura(g, [[-46, -110], [-34, -96], [-44, -84], [-26, -74]], 4);
        pontos(g, [[-14, -132], [8, -84]], 7, 12);
      },
    },
    perna('p2', -28, 76, 13, P, 0, { joelho: -9 }),
    perna('p3', 38, 92, 13, P, 1),
    castical('galho0', -1, 66, -150, [[-20, -214], [10, -232], [38, -218]]),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [44, -124],
      fn: (g) => {
        bl(g, [[24, -144], [56, -154], [86, -140], [84, -104], [60, -88], [34, -92]], P, 0);
        for (const [x, h] of [[44, 26], [56, 34], [68, 22]]) fiapo(g, x, -92, h, P);
        goela(g, [[72, -104], [136, -86], [132, -64], [104, -62], [76, -82]], 98, -82, 17, 8);
        // a caveira por cima do pano
        bl(g, [[60, -122], [66, -148], [90, -152], [110, -134], [140, -104], [146, -88], [132, -82], [104, -92], [74, -100]], O, 3);
        presas(g, 90, -95, 138, -83, 4, 11, 1);
        olhoBrasa(g, 90, -128, 12, 10, 0.4);
        olhoBrasa(g, 112, -120, 5.5, 6, 0.4);
        oval(g, 134, -97, 5, 3.4, '#14060c', 0.6);
        rachadura(g, [[70, -146], [78, -136], [72, -124]], 2.4);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [74, -94],
      abre: 0.5,
      resto: 0.25,
      fn: (g) => {
        bl(g, [[68, -96], [98, -78], [132, -72], [130, -62], [100, -62], [72, -80]], S, 0);
        presas(g, 98, -77, 128, -72, 3, 9, -1);
      },
    },
    castical('galho1', 1, 88, -148, [[106, -226], [136, -236], [164, -212]]),
  ],
});

// ---- Cachorro Descosturado: pele e osso, a costura do focinho ao peito arrebentou e a cara abre em duas
bicho('cachorro', true, {
  e: 0.94,
  alto: 142,
  contorno: 8,
  peso: 0.2,
  passada: 9,
  pecas: [
    perna('p0', -46, 48, 9, S, 1, { joelho: -8 }),
    perna('p1', 10, 54, 8, S, 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-54, -66],
      // o rabo já virou linha solta
      fn: (g) => (cordao(g, [[-50, -66], [-78, -78], [-92, -104], [-76, -116], [-70, -100]], 7, S, 0), pontos(g, [[-60, -72], [-80, -82], [-90, -102]], 6, 9)),
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // a barriga chupada e a espinha marcada
        for (const [x, y] of [[-40, -76], [-24, -78], [-8, -84], [8, -92]]) pol(g, [[x - 8, y + 6], [x - 4, y - 11], [x + 9, y + 3]], S, 0);
        dentroDe(g, [[-62, -48], [-60, -70], [-34, -76], [0, -88], [28, -100], [44, -82], [36, -46], [14, -38], [-14, -58], [-38, -46]], P, () =>
          forma(g, [[-80, -56], [-20, -66], [40, -58], [50, -20], [-80, -20]], S));
        // o peito descosturado
        bl(g, [[8, -84], [24, -72], [26, -50], [14, -46], [4, -62]], BREU.goela, 2.4);
        oval(g, 15, -63, 6, 12, BRASA, -0.2);
        for (const y of [-76, -65, -54]) risco(g, [[2, y], [30, y + 3]], 3, D);
        for (const x of [-44, -32, -20]) risco(g, [[x, -70], [x + 4, -56]], 2.6, C);
      },
    },
    perna('p2', -32, 50, 10, P, 0, { joelho: -8 }),
    perna('p3', 26, 56, 9, P, 1, { garra: 2 }),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [30, -88],
      fn: (g) => {
        bl(g, [[14, -84], [22, -112], [50, -116], [58, -84], [38, -68]], P, 0);
        goela(g, [[36, -96], [80, -114], [110, -103], [112, -78], [82, -56], [42, -74]], 66, -92, 21, 17);
        bl(g, [[52, -84], [80, -92], [104, -84], [116, -92, 1], [106, -74], [78, -76]], BREU.lingua, 0);
      },
    },
    {
      n: 'focinho',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [40, -96],
      abre: -0.6,
      resto: 0.3,
      fn: (g) => {
        bl(g, [[36, -116], [16, -142], [12, -122, 1], [20, -108], [34, -102]], S, 0);
        bl(g, [[28, -96], [32, -122], [58, -130], [86, -118], [122, -112], [128, -100], [96, -98], [58, -94]], P, 0);
        pol(g, [[46, -122], [44, -152], [66, -124]], P, 0);
        presas(g, 58, -96, 124, -102, 6, 14, 1);
        olhoBrasa(g, 62, -113, 11, 9, 0.2);
        olhoBrasa(g, 88, -110, 5, 4.4, 0.2);
        pontos(g, [[38, -118], [46, -100]], 5, 8);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [40, -80],
      abre: 0.7,
      resto: 0.35,
      fn: (g) => {
        bl(g, [[32, -82], [62, -80], [116, -82], [120, -72], [88, -60], [50, -60]], S, 0);
        presas(g, 58, -79, 114, -81, 5, 13, -1);
        // as linhas que ainda seguravam a boca
        for (const x of [66, 84]) risco(g, [[x, -66], [x - 3, -54], [x + 3, -44]], 2.8, BRASA);
      },
    },
  ],
});

// ---- Gato de Garra: a espinha em arco, todo eriçado, sorriso de orelha a orelha e lâminas no lugar das unhas
const laminas = (n, x, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -60],
  fn: (g) => {
    bl(g, [[x - 9, -66, 1], [x - 8, -30], [x - 11, -8], [x + 14, -6], [x + 6, -30], [x + 10, -66, 1]], cor, 0);
    for (const [d, y, l] of [[-7, -2, 15], [3, -5, 25], [9, -13, 38]]) bl(g, [[x + d - 3, y - 4, 1], [x + d + l * 0.6, y - 6], [x + d + l, 5, 1], [x + d + l * 0.5, y + 1], [x + d - 2, y + 3, 1]], D, 2.4);
  },
});
bicho('gato', true, {
  e: 0.88,
  alto: 176,
  contorno: 8,
  passada: 7,
  pecas: [
    perna('p0', -48, 62, 9, S, 1, { joelho: -9 }),
    laminas('p1', 2, S, 0),
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-54, -78],
      fn: (g) => {
        // eriçado feito escova, com a ponta partida
        bl(g, [[-46, -82], [-72, -84], [-88, -108, 1], [-82, -116], [-98, -134, 1], [-84, -142], [-96, -170, 1], [-74, -154], [-60, -174, 1], [-62, -140],
          [-54, -128, 1], [-64, -116], [-52, -104]], S, 0);
        rachadura(g, [[-60, -92], [-74, -114], [-74, -144]], 2.6);
      },
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const [x, y, a] of [[-54, -100, -16], [-40, -120, -14], [-20, -134, -8], [2, -132, 2], [22, -118, 8]]) pol(g, [[x - 9, y + 12], [x + a, y - 25], [x + 12, y + 8]], S, 0);
        dentroDe(g, [[-62, -58], [-64, -90], [-44, -118], [-14, -132], [16, -122], [38, -92], [36, -60], [16, -64], [-10, -88], [-36, -66]], P, () =>
          forma(g, [[-90, -66], [-44, -84], [-12, -104], [20, -84], [60, -76], [60, -30], [-90, -30]], S));
        // as rajas do gato viraram rasgos acesos
        for (const l of [[[-50, -106], [-44, -90], [-50, -78]], [[-26, -124], [-20, -108], [-26, -98]], [[4, -124], [4, -108], [12, -98]]]) rachadura(g, l, 3.4);
      },
    },
    perna('p2', -34, 60, 10, P, 0, { joelho: -9 }),
    laminas('p3', 42, P, 1),
    { n: 'orelha0', papel: 'orelha', na: 'cabeca', fase: 0, pivo: [34, -96], fn: (g) => pol(g, [[22, -90], [10, -132], [28, -118], [32, -126], [50, -100]], S, 0) },
    {
      n: 'orelha1',
      papel: 'orelha',
      na: 'cabeca',
      fase: 1,
      pivo: [76, -98],
      fn: (g) => (bl(g, [[62, -100], [86, -138, 1], [94, -90]], P, 0), risco(g, [[76, -102], [85, -122]], 2.6, BRASA)),
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [32, -84],
      fn: (g) => {
        for (const l of [[[16, -72], [-2, -60], [20, -60]], [[96, -72], [116, -62], [94, -58]]]) pol(g, l, P, 0);
        bl(g, [[14, -70], [18, -96], [42, -106], [74, -106], [98, -92], [102, -68], [82, -44], [54, -38], [28, -46]], P, 0);
        goela(g, [[18, -74, 1], [38, -62], [60, -58], [82, -62], [102, -76, 1], [94, -52], [62, -36], [30, -48]], 61, -51, 24, 8);
        presas(g, 26, -69, 58, -59, 4, 13, 1);
        presas(g, 58, -59, 96, -71, 5, 13, 1);
        presas(g, 34, -48, 88, -47, 6, 9, -1);
        olhoBrasa(g, 42, -84, 12, 9, 0.35);
        olhoBrasa(g, 78, -84, 10, 7.5, -0.35);
        oval(g, 43, -84, 2, 8, '#14060c');
        oval(g, 78, -84, 2, 7, '#14060c');
      },
    },
  ],
});

// ---- Texugo Cavador: quase só ombro e pá. A cara listrada de osso sai de dentro da corcova
const paDeCavar = (n, x, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -36],
  fn: (g) => {
    bl(g, [[x - 18, -50], [x + 10, -52], [x + 20, -28], [x + 16, -8], [x - 10, -8], [x - 20, -26]], cor, 0);
    bl(g, [[x - 14, -18], [x + 22, -24], [x + 34, -6], [x + 26, 5], [x - 14, 5]], C, 2.6);
    for (const d of [-8, 4, 16, 27]) bl(g, [[x + d - 6, -8, 1], [x + d + 7, -10, 1], [x + d + 17, 7, 1], [x + d + 2, 6]], D, 2.2);
  },
});
bicho('texugo', true, {
  e: 0.98,
  alto: 122,
  contorno: 9,
  peso: 0.7,
  passada: 7,
  pecas: [
    perna('p0', -62, 24, 13, S, 1, { joelho: 0 }),
    paDeCavar('p1', 30, S, 0),
    { n: 'rabo', papel: 'rabo', pivo: [-80, -38], fn: (g) => pol(g, [[-74, -50], [-108, -52], [-96, -40], [-112, -28], [-76, -28]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // terra e raiz grudadas nas costas
        for (const [x, y, a, h] of [[-66, -66, -14, 20], [-44, -82, -10, 26], [-18, -98, -8, 30], [10, -106, 0, 30], [34, -98, 10, 24]]) pol(g, [[x - 13, y + 12], [x + a, y - h], [x + 14, y + 10]], S, 0);
        dentroDe(g, [[-84, -18], [-86, -48], [-58, -72], [-20, -94], [24, -104], [56, -80], [62, -40], [40, -12], [-20, -6], [-64, -6]], P, () =>
          forma(g, [[-110, -30], [-40, -34], [20, -40], [80, -50], [70, 10], [-110, 10]], S));
        rachadura(g, [[-64, -56], [-50, -46], [-56, -34], [-38, -26]], 4);
        rachadura(g, [[-20, -82], [-8, -68], [-16, -56]], 3.4);
        pontos(g, [[-42, -68], [-24, -34]], 6, 11);
      },
    },
    perna('p2', -44, 24, 14, P, 0, { joelho: 0, garra: 2 }),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -58],
      fn: (g) => {
        oval(g, 40, -92, 11, 11, S);
        goela(g, [[42, -54], [122, -52], [114, -28], [78, -18], [44, -30]], 74, -38, 22, 9);
        dentroDe(g, [[26, -56], [28, -84], [52, -96], [82, -86], [112, -66], [130, -54], [118, -46], [80, -48], [44, -44]], P, () => {
          forma(g, [[26, -104], [58, -100], [96, -80], [134, -58], [126, -52], [86, -70], [52, -82], [24, -84]], O);
          forma(g, [[20, -62], [52, -58], [90, -58], [124, -50], [84, -42], [40, -40]], O);
        });
        rachadura(g, [[32, -86], [58, -92], [98, -74]], 3.4);
        rachadura(g, [[34, -58], [56, -54], [84, -53]], 2.8);
        presas(g, 58, -48, 120, -48, 6, 13, 1);
        olhoBrasa(g, 66, -70, 11, 7.5, 0.35);
        olhoBrasa(g, 92, -65, 5.5, 4, 0.35);
        oval(g, 125, -56, 7, 6, '#14060c');
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [42, -40],
      abre: 0.5,
      resto: 0.25,
      fn: (g) => {
        bl(g, [[36, -42], [70, -28], [114, -34], [112, -22], [76, -10], [42, -20]], S, 0);
        presas(g, 70, -29, 110, -33, 4, 14, -1);
      },
    },
    paDeCavar('p3', 48, P, 1),
  ],
});

// ---- Macaco Marionete: mole, pendurado na cruzeta por linhas acesas, com a cabeça caída de lado e o sorriso aberto demais
const bracoMole = (n, pts, cor, fase) => ({
  n,
  papel: 'braco',
  fase,
  pivo: pts[0],
  fn: (g) => {
    const [cx, cy] = pts[1];
    const [mx, my] = pts.at(-1);
    cordao(g, pts, 11, cor, 0);
    oval(g, cx, cy, 7, 7, cor);
    for (const d of [-8, 0, 8]) cordao(g, [[mx, my], [mx + d * 0.8, my + 9], [mx + d, my + 20]], 4.6, cor, 0);
    olhoBrasa(g, cx, cy, 3.4, 3.4);
  },
});
bicho('macaquinho', true, {
  e: 0.84,
  alto: 226,
  contorno: 8,
  passada: 8,
  pecas: [
    {
      n: 'linhas',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-52, -206], [-44, -110]], [[60, -222], [56, -118]], [[4, -214], [10, -130]], [[-20, -210], [-14, -60]]]) {
          g.strokeStyle = BRASA;
          g.lineWidth = 3.4;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(...l[0]);
          g.lineTo(...l[1]);
          g.stroke();
        }
        // a cruzeta de madeira
        pol(g, [[-62, -210], [68, -230], [70, -220], [-60, -200]], C, 2.4);
        pol(g, [[-10, -232], [2, -234], [16, -198], [4, -195]], P, 2.4);
      },
    },
    { n: 'rabo', papel: 'rabo', pivo: [-16, -40], fn: (g) => (cordao(g, [[-14, -40], [-40, -30], [-62, -44], [-66, -70], [-50, -78], [-46, -64]], 8, S, 0), pontos(g, [[-28, -34], [-58, -42]], 5, 10)) },
    bracoMole('b0', [[18, -80], [56, -116], [66, -84], [62, -60]], S, 1),
    ...[[-12, 0, P], [12, 1, S]].map(([x, fase, cor]) => ({
      n: `p${fase}`,
      papel: 'perna',
      fase,
      pivo: [x, -36],
      fn: (g) => (cordao(g, [[x, -42], [x + 6, -24], [x - 2, -6]], 11, cor, 0), bl(g, [[x - 9, -8], [x + 4, -11], [x + 18, 1, 1], [x - 8, 3]], cor, 0)),
    })),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-22, -40], [-26, -72], [-12, -92], [16, -92], [26, -72], [20, -42], [0, -34]], P, () => forma(g, [[-40, -52], [0, -56], [40, -62], [40, -20], [-40, -20]], S));
        rachadura(g, [[2, -88], [-2, -70], [4, -56], [0, -42]], 4);
        pontos(g, [[2, -86], [2, -44]], 9, 11);
      },
    },
    bracoMole('b1', [[-16, -82], [-46, -106], [-60, -74], [-54, -46]], P, 0),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [4, -92],
      fn: (g) => {
        g.translate(8, -92);
        g.rotate(0.3);
        for (const x of [-38, 38]) {
          oval(g, x, -30, 14, 16, S);
          oval(g, x, -30, 6, 8, BREU.goela);
        }
        bl(g, [[-10, -60], [-14, -76, 1], [0, -68], [6, -82, 1], [14, -60]], S, 0);
        bl(g, [[-34, -24], [-30, -52], [-4, -66], [26, -56], [36, -30], [28, 0], [2, 10], [-26, 2]], P, 0);
        goela(g, [[-30, -22, 1], [-12, -14], [4, -12], [20, -15], [34, -26, 1], [24, 0], [2, 9], [-20, 1]], 3, -2, 16, 7);
        presas(g, -24, -19, 30, -21, 7, 10, 1);
        presas(g, -18, 1, 22, 0, 5, 8, -1);
        olhoBrasa(g, -13, -38, 12, 12);
        olhoBrasa(g, 17, -38, 8, 8);
        // o canto da boca, costurado até a orelha
        pontos(g, [[-30, -22], [-36, -36]], 4, 7);
      },
    },
  ],
});

// ---- Cobra de Linha: um novelo de onde sobe o pescoço, desfiando, com a boca escancarada
const volta = (g, x, y, rx, ry, cor) => {
  oval(g, x, y, rx, ry, cor);
  for (const k of [-0.55, -0.15, 0.25]) risco(g, [[x - rx * 0.82, y + ry * k], [x, y + ry * (k + 0.38)], [x + rx * 0.82, y + ry * k]], 2.6, cor === P ? S : C);
};
bicho('cobra', true, {
  e: 0.98,
  alto: 146,
  contorno: 8,
  pecas: [
    {
      n: 'cauda',
      papel: 'rabo',
      pivo: [-40, -12],
      fn: (g) => (cordao(g, [[-36, -12], [-66, -8], [-84, -22], [-104, -16]], 13, S, 0), risco(g, [[-96, -18], [-112, -30], [-124, -18], [-138, -26]], 3.6, BRASA)),
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        volta(g, -4, -15, 54, 18, S);
        volta(g, -8, -34, 42, 16, P);
        for (const l of [[[34, -8], [54, -2], [66, -8]], [[-44, -26], [-62, -38], [-58, -50]]]) risco(g, l, 3.4, BRASA);
        pontos(g, [[-36, -12], [-4, -4], [30, -10]], 6, 13);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [-6, -38],
      fn: (g) => {
        // o pescoço enrolado em linha
        bl(g, [[-24, -32], [-36, -62], [-26, -94], [0, -118], [22, -104], [6, -84], [-2, -62], [14, -32]], P, 0);
        for (const [y, x, u] of [[-44, -28, 6], [-58, -33, -2], [-72, -32, 0], [-86, -26, 6]]) risco(g, [[x, y], [(x + u) / 2, y + 6], [u, y]], 3, S);
        for (const [y, x] of [[-51, -8], [-65, -12], [-79, -8]]) risco(g, [[x - 9, y], [x, y + 4], [x + 9, y]], 3.4, BRASA);
        // o capelo rasgado
        for (const l of [[[-26, -84], [-52, -100], [-24, -104]], [[-22, -100], [-40, -126], [-6, -118]]]) pol(g, l, S, 0);
        goela(g, [[2, -112], [58, -134], [76, -96], [50, -64], [8, -80]], 30, -98, 17, 15);
        // a língua é uma agulha com linha
        risco(g, [[30, -92], [56, -98], [72, -92]], 4, BRASA);
        pol(g, [[70, -96], [100, -90], [71, -88]], D, 1.8);
      },
    },
    {
      n: 'tampa',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [0, -108],
      abre: -0.5,
      resto: 0.45,
      fn: (g) => {
        bl(g, [[-16, -100], [-14, -124], [14, -136], [48, -128], [78, -110], [74, -102], [40, -104], [6, -98]], P, 0);
        for (const [x, y, h] of [[62, -106, 30], [44, -106, 22]]) bl(g, [[x - 6, y, 1], [x + 7, y + 1, 1], [x + 3, y + h * 0.6], [x - 3, y + h, 1], [x - 5, y + h * 0.5]], D, 2);
        presas(g, 12, -100, 36, -104, 3, 8, 1);
        olhoBrasa(g, 24, -121, 12, 8, 0.25);
        olhoBrasa(g, 50, -118, 5.5, 4.5, 0.3);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [2, -84],
      abre: 0.5,
      resto: 0.35,
      fn: (g) => {
        bl(g, [[-10, -92], [14, -84], [58, -86], [66, -78], [40, -68], [4, -66]], S, 0);
        presas(g, 24, -83, 60, -85, 4, 13, -1);
      },
    },
  ],
});

// ---- Ouriço Alfineteiro: uma almofada de alfinetes que é quase toda boca. No aviso os alfinetes crescem para fora
const alfinetes = (n, lista, cor) => ({
  n,
  papel: 'infla',
  pivo: [-4, -36],
  fn: (g) => {
    for (const [a, r, t] of lista) {
      const [cx, cy] = [Math.cos(a), Math.sin(a)];
      cordao(g, [[-4 + cx * 26, -36 + cy * 20], [-4 + cx * r * 0.6, -36 + cy * r * 0.6], [-4 + cx * r, -36 + cy * r]], 3.6, cor, 0);
      olhoBrasa(g, -4 + cx * r, -36 + cy * r, t, t);
    }
  },
});
bicho('ourico', true, {
  e: 1,
  alto: 142,
  contorno: 8,
  peso: 0.2,
  passada: 6,
  pecas: [
    alfinetes('fundo', [[-3.25, 84, 6], [-2.86, 98, 7], [-2.45, 86, 6], [-2.02, 104, 7.5], [-1.6, 88, 6], [-1.18, 100, 7], [-0.78, 84, 5.5]], C),
    perna('p0', -30, 14, 9, S, 1, { joelho: 0 }),
    perna('p1', 18, 14, 9, S, 0, { joelho: 0 }),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // espinhos de pano na borda, entre um alfinete e outro
        for (let i = 0; i < 12; i++) {
          const a = -3.5 + i * 0.27;
          const [x, y] = [-4 + Math.cos(a) * 44, -36 + Math.sin(a) * 34];
          pol(g, [[x - Math.sin(a) * 9, y + Math.cos(a) * 9], [x + Math.cos(a) * 22, y + Math.sin(a) * 22], [x + Math.sin(a) * 9, y - Math.cos(a) * 9]], S, 0);
        }
        dentroDe(g, [[-52, -18], [-52, -48], [-28, -70], [8, -74], [40, -56], [48, -28], [32, -6], [-28, -4]], P, () => forma(g, [[-80, -22], [-20, -16], [60, -12], [60, 20], [-80, 20]], S));
        pontos(g, [[-42, -28], [-26, -56]], 6, 11);
      },
    },
    perna('p2', -14, 12, 10, P, 0, { joelho: 0, garra: 2 }),
    perna('p3', 34, 12, 10, P, 1, { joelho: 0, garra: 2 }),
    alfinetes('frente', [[-2.68, 62, 5], [-2.22, 66, 5.5], [-1.8, 64, 5]], O),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [6, -34],
      fn: (g) => {
        goela(g, [[4, -40], [70, -40], [66, -14], [36, -6], [6, -16]], 34, -25, 19, 9);
        bl(g, [[-6, -34], [0, -56], [24, -66], [46, -58], [62, -46], [82, -50, 1], [76, -36], [44, -36], [14, -34]], P, 0);
        presas(g, 12, -36, 72, -38, 6, 12, 1);
        olhoBrasa(g, 24, -51, 10, 8.5, 0.2);
        olhoBrasa(g, 48, -49, 5.5, 5, 0.2);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [4, -24],
      abre: 0.45,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[-4, -28], [26, -15], [66, -20], [66, -10], [36, 0], [2, -8]], S, 0);
        presas(g, 22, -16, 62, -20, 4, 11, -1);
      },
    },
  ],
});
