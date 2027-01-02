// Os da água, de dia e do avesso: Peixe (Peixe-Agulha), Tartaruga (Casco Vazio), Polvo (Polvo de Linha), Lula (Lula Lança) e
// Tubarão (Tubarão Descosturado). `afunda` é quantos blocos do desenho ficam debaixo da linha d'água.
import { pesponto, botao, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { AV, bl, pol, ov, cordao, risco, oval, forma, K } from './comum.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas, goela, pontos } from './comum.js';

const agua = (tipo, avesso, op) => bicho(tipo, avesso, { anda: 'nado', ...op });
const { pano: P, sombra: S } = BREU;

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
// Peixe-Agulha: magro e torto, com uma agulha de costura no lugar do focinho
agua('peixe', true, {
  e: 0.8,
  alto: 96,
  afunda: 0.22,
  contorno: 8,
  pecas: [
    {
      n: 'rabo',
      papel: 'rabo',
      pivo: [-56, -36],
      fn: (g) => pol(g, [[-50, -44], [-74, -50], [-104, -84], [-92, -52], [-112, -44], [-90, -34], [-102, -6], [-72, -24], [-50, -28]], S, 0),
    },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const l of [[[-44, -50], [-54, -84], [-24, -58]], [[-24, -58], [-20, -100], [2, -64]], [[0, -62], [12, -88], [22, -60]]]) pol(g, l, S, 0);
        dentroDe(g, [[-66, -36], [-40, -56], [-8, -66], [24, -62], [32, -36], [10, -18], [-24, -14], [-48, -26]], P, () =>
          forma(g, [[-70, -30], [-20, -30], [40, -34], [40, 0], [-70, 0]], S));
        // o talho na barriga, com a brasa entre as espinhas
        bl(g, [[-46, -38], [-20, -50], [4, -44], [-2, -30], [-28, -26]], BREU.goela, 2.4);
        oval(g, -20, -38, 15, 6, BRASA);
        for (const x of [-34, -20, -7]) risco(g, [[x + 3, -50], [x - 3, -26]], 4, BREU.osso);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [12, -40],
      fn: (g) => {
        goela(g, [[12, -46], [88, -56], [80, -34], [40, -24], [12, -32]], 34, -40, 16, 7);
        pol(g, [[52, -64], [134, -66], [52, -46]], BREU.osso, 3);
        risco(g, [[60, -57], [84, -61]], 3.4, K);
        bl(g, [[4, -32], [0, -60], [18, -78], [44, -76], [66, -60], [62, -46], [40, -44], [16, -38]], P, 0);
        presas(g, 26, -44, 90, -55, 5, 13, 1);
        olhoBrasa(g, 34, -61, 12, 10, 0.2);
        pol(g, [[12, -78], [50, -66], [48, -74], [24, -84]], P, 0);
        rachadura(g, [[8, -64], [16, -54], [8, -44]], 2.4);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [10, -36],
      abre: 0.55,
      resto: 0.25,
      fn: (g) => {
        bl(g, [[6, -40], [32, -32], [84, -42, 1], [78, -30], [42, -16], [12, -18]], S, 0);
        presas(g, 32, -32, 80, -41, 4, 12, -1);
      },
    },
  ],
});

// ---- tartaruga
const nadadeira = (n, x, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -22],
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
// nadadeira em farrapo, com garras
const remo = (n, x, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  pivo: [x, -22],
  fn: (g) => {
    bl(g, [[x - 13, -26], [x + 13, -26], [x + 34, -8], [x + 36, 6, 1], [x + 18, 0], [x + 12, 10, 1], [x + 2, 0], [x - 14, 4, 1]], cor, 0);
    for (const k of [14, 24]) pol(g, [[x + k, -4], [x + k + 11, 8], [x + k + 9, -8]], BREU.dente, 1.6);
  },
});
// Casco Vazio: sem cabeça nem corpo. O casco rachado abre na frente feito bocarra, com os olhos lá no fundo
agua('tartaruga', true, {
  e: 0.9,
  alto: 128,
  afunda: 0.2,
  contorno: 8,
  peso: 0.5,
  pecas: [
    remo('p0', -44, S, 1),
    remo('p1', 34, S, 0),
    {
      n: 'vazio',
      papel: 'corpo',
      fn: (g) => {
        forma(g, [[-44, -26], [60, -24], [66, -52], [50, -80], [0, -90], [-44, -60]], K);
        olhoBrasa(g, 12, -52, 11, 9, -0.2);
        olhoBrasa(g, 44, -56, 8, 7, 0.2);
      },
    },
    {
      n: 'base',
      papel: 'corpo',
      fn: (g) => {
        presas(g, -14, -31, 70, -34, 6, 9, -1);
        bl(g, [[-68, -38], [-30, -32], [20, -29], [74, -36, 1], [68, -14], [10, -2], [-52, -8]], S, 0);
        pontos(g, [[-40, -20], [40, -16]], 5, 14);
      },
    },
    {
      n: 'casco',
      papel: 'mandibula',
      pivo: [-60, -36],
      abre: -0.42,
      resto: 0.8,
      fn: (g) => {
        for (const l of [[[-66, -62], [-96, -84], [-50, -88]], [[-48, -88], [-54, -128], [-18, -104]], [[-10, -104], [2, -144], [26, -100]], [[32, -96], [58, -122], [56, -78]]]) pol(g, l, S, 0);
        presas(g, -14, -41, 76, -46, 6, 11, 1);
        dentroDe(g, [[-74, -34], [-72, -66], [-42, -98], [4, -108], [46, -92], [76, -60], [82, -44, 1], [30, -44], [-24, -38]], P, () => {
          forma(g, [[-90, -52], [-30, -52], [20, -60], [90, -58], [90, -20], [-90, -20]], S);
          for (const l of [[[-56, -62], [-34, -84], [-18, -66], [-34, -52]], [[-8, -92], [16, -94], [24, -72], [-2, -66]], [[36, -80], [56, -66], [50, -56], [32, -60]]]) bl(g, l, BREU.claro, 3);
        });
        rachadura(g, [[-24, -104], [-14, -84], [-26, -70], [-8, -58], [-12, -44]], 4);
        rachadura(g, [[-14, -84], [2, -80], [8, -66]], 3);
        rachadura(g, [[40, -90], [32, -76], [44, -64]], 3);
      },
    },
    remo('p2', -30, P, 0),
    remo('p3', 46, P, 1),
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
  jato: true,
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
// braço de pano desfiado: afina, solta fiapo na ponta e tem a costura acesa
const farrapo = (n, l, cor, fase, w) => ({
  n,
  papel: 'orelha',
  fase,
  pivo: l[0],
  fn: (g) => {
    risco(g, l, w, cor);
    const [x, y] = l.at(-1);
    const [ax, ay] = l.at(-2);
    const s = Math.sign(x - ax);
    // a ponta enrola em gancho e larga um fio aceso
    risco(g, [[ax, ay], [x, y], [x + s * 14, y + 6], [x + s * 8, y + 17]], 9, cor);
    risco(g, [[x + s * 3, y], [x + s * 16, y - 12], [x + s * 13, y - 26]], 3, BRASA);
    pontos(g, l.slice(1, 4), 4, 13);
  },
});
// Polvo de Linha: a cabeça murcha caída para trás, amarrada em linha acesa, e os braços de pano desfiado para fora da água
agua('polvo', true, {
  e: 0.9,
  alto: 150,
  afunda: 0.24,
  contorno: 8,
  jato: true,
  pecas: [
    farrapo('b0', [[-24, -26], [-58, -22], [-84, -50], [-78, -84], [-98, -98]], S, 1, 17),
    farrapo('b1', [[22, -26], [58, -18], [86, -44], [80, -78], [100, -90]], S, 0, 17),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-34, -16], [-40, -52], [-60, -84], [-66, -118], [-40, -142], [0, -138], [34, -116], [50, -80], [46, -44], [36, -14], [0, -8]], P, () =>
          forma(g, [[-90, -150], [-52, -134], [-44, -92], [-22, -56], [-10, -20], [50, -14], [50, 10], [-90, 10]], S));
        // a linha que aperta a cabeça, com a ponta solta
        for (const l of [[[-64, -106], [-34, -114], [2, -132]], [[-60, -92], [-20, -106], [34, -114]], [[-42, -60], [-24, -64], [-14, -60]]]) rachadura(g, l, 4);
        rachadura(g, [[-64, -106], [-80, -98], [-76, -82], [-86, -72]], 2.6);
        olhoBrasa(g, 0, -82, 15, 13, 0.2);
        olhoBrasa(g, 35, -84, 8, 9, -0.2);
        pol(g, [[-22, -98], [16, -90], [14, -100], [-14, -106]], S, 0);
        goela(g, [[-18, -54], [16, -62], [50, -56], [46, -30], [16, -18], [-14, -30]], 16, -42, 20, 10);
        presas(g, -14, -56, 48, -58, 5, 15, 1);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      pivo: [-18, -40],
      abre: 0.4,
      resto: 0.3,
      fn: (g) => {
        presas(g, -8, -36, 46, -38, 4, 13, -1);
        bl(g, [[-24, -44], [-6, -36], [18, -32], [48, -40, 1], [46, -20], [20, -6], [-14, -12]], S, 0);
      },
    },
    farrapo('b2', [[-14, -18], [-36, -4], [-58, -14], [-60, -36], [-74, -44]], P, 0, 15),
    farrapo('b3', [[16, -16], [40, -2], [62, -10], [66, -32], [80, -38]], P, 1, 15),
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
  jato: true,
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
const tiras = (g, ls, cor) => {
  for (const l of ls) {
    risco(g, l, 15, cor);
    const [x, y] = l.at(-1);
    // a ponta larga em folha, rasgada num lado só
    pol(g, [[x + 22, y - 3], [x + 6, y - 12], [x - 20, y - 2], [x - 4, y + 3], [x - 6, y + 11], [x + 8, y + 7], [x + 22, y + 5]], cor, 0);
    rachadura(g, l.slice(1), 2.4);
  }
};
// Lula Lança: vem de lança na frente, um olho enorme e os tentáculos em farrapo atrás
agua('lula', true, {
  e: 0.88,
  alto: 124,
  afunda: 0.3,
  contorno: 8,
  jato: true,
  pecas: [
    { n: 'tent0', papel: 'rabo', fase: 0, pivo: [-36, -56], fn: (g) => tiras(g, [[[-30, -66], [-66, -84], [-92, -74], [-124, -98]], [[-30, -48], [-64, -36], [-94, -46], [-130, -26]]], S) },
    { n: 'tent1', papel: 'rabo', fase: 1, pivo: [-36, -56], fn: (g) => tiras(g, [[[-30, -60], [-70, -62], [-96, -56], [-136, -66]], [[-26, -42], [-54, -20], [-80, -26], [-104, -6]]], P) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        pol(g, [[-8, -78], [-34, -112], [-10, -106], [-6, -134], [16, -110], [30, -122], [46, -78]], S, 0);
        pol(g, [[66, -80], [160, -62], [66, -48]], BREU.osso, 3);
        risco(g, [[80, -66], [132, -62]], 3.4, K);
        goela(g, [[26, -50], [84, -54], [80, -30], [50, -20], [24, -28]], 42, -38, 17, 8);
        dentroDe(g, [[-46, -42], [-48, -72], [-22, -92], [26, -94], [66, -84], [88, -64], [84, -50], [40, -46], [26, -30], [-16, -22]], P, () =>
          forma(g, [[-60, -40], [-20, -36], [30, -40], [30, 0], [-60, 0]], S));
        presas(g, 32, -48, 86, -53, 5, 13, 1);
        olhoBrasa(g, 0, -62, 21, 19);
        pol(g, [[-28, -84], [26, -74], [22, -86], [-14, -94]], S, 0);
        // a lança amarrada na cabeça
        for (const x of [58, 68, 78]) rachadura(g, [[x - 3, -86 + (x - 58) * 0.6], [x + 3, -66], [x, -54]], 2.6);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      pivo: [24, -36],
      abre: 0.55,
      resto: 0.25,
      fn: (g) => {
        presas(g, 38, -32, 78, -36, 4, 12, -1);
        bl(g, [[16, -40], [44, -31], [82, -38, 1], [76, -24], [46, -12], [18, -18]], S, 0);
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
// Tubarão Descosturado: a mandíbula grande demais para o corpo e o flanco aberto na costura, com a brasa lá dentro
agua('tubarao', true, {
  e: 0.92,
  alto: 172,
  afunda: 0.42,
  contorno: 9,
  peso: 0.7,
  pecas: [
    {
      n: 'ponta',
      papel: 'rabo',
      na: 'rabo',
      fase: 1,
      pivo: [-108, -52],
      fn: (g) => pol(g, [[-100, -60], [-128, -84], [-150, -128], [-140, -82], [-160, -78], [-138, -56], [-154, -14], [-122, -36], [-100, -44]], S, 0),
    },
    { n: 'rabo', papel: 'rabo', fase: 0, pivo: [-68, -54], fn: (g) => bl(g, [[-58, -84], [-92, -66], [-116, -62], [-116, -44], [-90, -40], [-56, -28]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // a barbatana rasgada
        pol(g, [[-36, -90], [-34, -166], [-16, -142], [-12, -156], [2, -126], [16, -130], [30, -96]], S, 0);
        rachadura(g, [[-28, -146], [-20, -124], [-22, -106]], 3);
        dentroDe(g, [[-84, -54], [-60, -84], [-14, -104], [40, -108], [70, -80], [62, -28], [10, -12], [-50, -24]], P, () =>
          forma(g, [[-100, -44], [-20, -34], [80, -40], [80, 10], [-100, 10]], S));
        bl(g, [[-66, -58], [-24, -84], [20, -78], [28, -58], [-8, -40], [-46, -42]], BREU.goela, 3);
        oval(g, -16, -60, 30, 13, BRASA);
        oval(g, -14, -60, 16, 6, '#ff7468');
        // os pontos que arrebentaram, ainda atravessados
        for (const [x, y] of [[-44, -72], [-22, -84], [2, -82]]) risco(g, [[x - 3, y - 4], [x + 9, y + 20], [x + 1, y + 42]], 5.4, BREU.osso);
        pontos(g, [[28, -66], [44, -72]], 6, 9);
      },
    },
    { n: 'nada', papel: 'perna', fase: 0, pivo: [8, -26], fn: (g) => pol(g, [[-8, -34], [28, -30], [10, -10], [2, 14], [-10, -2], [-26, 12], [-20, -14]], S, 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [36, -68],
      fn: (g) => {
        goela(g, [[38, -76], [146, -98], [142, -46], [92, -16], [40, -34]], 72, -58, 30, 16);
        presas(g, 58, -72, 150, -96, 6, 25, 1);
        bl(g, [[22, -58], [18, -104], [54, -132], [108, -134], [160, -112, 1], [156, -96], [108, -86], [64, -68], [42, -56]], P, 0);
        olhoBrasa(g, 92, -112, 14, 8, 0.25);
        olhoBrasa(g, 124, -111, 6, 5, 0.1);
        pol(g, [[70, -130], [112, -112], [110, -122], [80, -138]], P, 0);
        for (const x of [34, 45, 56]) rachadura(g, [[x + 4, -110], [x - 3, -96], [x, -80]], 2.8);
      },
    },
    {
      n: 'queixo',
      papel: 'mandibula',
      na: 'cabeca',
      pivo: [36, -54],
      abre: 0.5,
      resto: 0.3,
      fn: (g) => {
        presas(g, 62, -48, 138, -62, 5, 22, -1);
        bl(g, [[26, -64], [66, -46], [130, -60], [148, -62, 1], [134, -34], [80, -12], [32, -22]], S, 0);
        pontos(g, [[64, -32], [112, -40]], 5, 12);
      },
    },
  ],
});
