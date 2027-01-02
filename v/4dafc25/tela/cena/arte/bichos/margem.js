// A fauna do brejo, da costa e da água: garça, pato, jacaré, lontra, libélula, caranguejo, gaivota, foca e o cardume. `nada` é
// quanto do desenho fica debaixo d'água quando ele entra nela. De dia, pano manso; do avesso, breu com neon (comum.js).
import { bicho } from './registro.js';
import { ave, olhinho, bl, pol, ov, cordao, risco, oval, forma, K, pesponto, dentroDe } from './moldes.js';
import { BRASA, BREU, QUENTE, olhoBrasa, rachadura, presas, goela, pontos } from './comum.js';

const { pano: P, sombra: S } = BREU;
const PONTO = '#f7e7c4';

// ---- garça: perna de palito e o pescoço em S
const palito = (n, x, cor, fase) => ({
  n,
  papel: 'perna',
  fase,
  fn: (g) => {
    cordao(g, [[x, -66], [x + 3, -34], [x, -3]], 3.6, cor, 2);
    for (const d of [-8, 2, 11]) cordao(g, [[x, -4], [x + d, 0]], 2.6, cor, 1.6);
  },
});
bicho('garca', false, {
  e: 0.84,
  alto: 158,
  anda: 'rapina',
  nada: 0.3,
  pecas: [
    { n: 'longe', papel: 'aberta', fase: 1, pivo: [0, -84], fn: (g) => bl(g, [[14, -86], [8, -124], [-18, -156, 1], [-26, -134], [-44, -138, 1], [-42, -116], [-58, -106, 1], [-30, -82]], '#b9c6d6', 3) },
    palito('p0', -8, '#d9953f', 1),
    palito('p1', 6, '#e8b04c', 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        bl(g, [[-30, -78], [-62, -62, 1], [-50, -76], [-64, -80, 1], [-28, -92]], '#8d9db4', 3);
        dentroDe(g, [[-38, -76], [-24, -98], [6, -102], [28, -88], [20, -66], [-12, -60]], '#f3f3f6', () => forma(g, [[-50, -76], [0, -70], [36, -80], [30, -50], [-50, -50]], '#cfd8e4'), 3.4);
        pesponto(g, [[-8, -98], [-12, -66]], '#b9c6d6', 8, 4);
      },
    },
    { n: 'fechada', papel: 'fechada', fn: (g) => (bl(g, [[8, -96], [4, -74], [-20, -66], [-52, -60, 1], [-34, -82], [-14, -98]], '#dfe5ee', 3), bl(g, [[-14, -70], [-52, -60, 1], [-34, -80]], '#8d9db4', 1.8)) },
    { n: 'perto', papel: 'aberta', fase: 0, pivo: [0, -84], fn: (g) => bl(g, [[16, -84], [4, -126], [-28, -150, 1], [-32, -128], [-52, -128, 1], [-46, -108], [-62, -94, 1], [-28, -74]], '#dfe5ee', 3) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [18, -86],
      fn: (g) => {
        cordao(g, [[16, -84], [38, -100], [34, -122], [20, -138], [32, -154]], 9, '#f3f3f6', 3);
        bl(g, [[24, -160], [4, -166], [-14, -156, 1], [6, -158], [22, -152]], '#3f4a63', 2.4);
        dentroDe(g, [[20, -150], [26, -168], [46, -168], [56, -156], [46, -145], [28, -144]], '#f3f3f6', () => forma(g, [[18, -172], [52, -172], [50, -161], [22, -160]], '#3f4a63'), 3);
        pol(g, [[52, -162], [98, -152], [52, -149]], '#e8b04c', 2.6);
        olhinho(g, 42, -156, 4.6);
      },
    },
  ],
});
// Garça Agulha: o bico é uma agulha de costura, com a linha acesa passada no olho dela
bicho('garca', true, {
  e: 0.96,
  alto: 184,
  contorno: 7,
  nada: 0.3,
  passada: 9,
  pecas: [
    palito('p0', -10, BREU.osso, 1),
    palito('p1', 8, BREU.osso, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const d of [0, 12, 24]) pol(g, [[-20, -92 + d], [-84 + d, -88 + d * 1.4], [-24, -74 + d * 0.5]], S, 0);
        dentroDe(g, [[-40, -76], [-26, -104], [8, -108], [32, -90], [22, -64], [-12, -56]], P, () => forma(g, [[-50, -76], [0, -68], [40, -80], [30, -40], [-50, -40]], S));
        rachadura(g, [[-22, -96], [-10, -84], [-18, -74], [0, -66]], 2.8);
      },
    },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [18, -90],
      fn: (g) => {
        cordao(g, [[16, -86], [44, -104], [38, -130], [18, -146], [34, -166]], 8, P, 0);
        pontos(g, [[38, -102], [38, -126], [22, -142]], 6, 11);
        for (const [x, y] of [[-10, -186], [-16, -170], [-6, -158]]) pol(g, [[28, -178], [x, y], [26, -162]], S, 0);
        bl(g, [[20, -160], [28, -182], [52, -182], [64, -166], [50, -152], [28, -152]], P, 0);
        pol(g, [[50, -178], [134, -158], [50, -158]], '#dfe8ff', 3);
        oval(g, 68, -167, 8, 3, '#14060c', 0.2);
        risco(g, [[68, -167], [78, -146], [62, -128], [74, -108], [60, -92]], 3, BRASA);
        olhoBrasa(g, 43, -169, 9, 8);
      },
    },
  ],
});

// ---- pato: cabeça verde, colar branco
bicho('pato', false, {
  e: 0.72,
  alto: 88,
  anda: 'rapina',
  nada: 0.2,
  pecas: ave({
    c: { pena: '#b8a792', asa: '#94806c', longe: '#7a6858', ponta: '#4a78c4', peito: '#8a5038', pe: '#ef8f3c' },
    gorda: 2,
    rabo: (g) => (bl(g, [[-20, -40], [-48, -46, 1], [-46, -28], [-22, -20]], '#f3ece0', 3), cordao(g, [[-40, -42], [-48, -54], [-38, -56]], 3, '#3a3340', 0)),
    cabeca: (g) => {
      bl(g, [[4, -52], [6, -66], [30, -66], [30, -50]], '#fbf5e8', 2.8);
      dentroDe(g, [[2, -64], [2, -86], [18, -98], [36, -92], [42, -76], [32, -63]], '#2f8a5a', () => forma(g, [[6, -100], [38, -100], [34, -88], [12, -86]], '#4fb37a'), 3.2);
      bl(g, [[37, -83], [54, -77], [68, -72], [64, -65], [38, -66]], '#f0b43c', 2.8);
      risco(g, [[42, -71], [62, -70]], 1.8);
      olhinho(g, 29, -81, 5);
    },
  }),
});

// ---- gaivota
bicho('gaivota', false, {
  e: 0.74,
  alto: 88,
  anda: 'rapina',
  nada: 0.18,
  pecas: ave({
    c: { pena: '#fbf8f2', asa: '#b4bfce', longe: '#97a4b6', ponta: '#3a3a4c', peito: '#ffffff', pe: '#ef9a3c' },
    rabo: (g) => bl(g, [[-18, -36], [-50, -34, 1], [-48, -20], [-20, -20]], '#e6e8ee', 3),
    cabeca: (g) => {
      dentroDe(g, [[2, -54], [2, -80], [18, -92], [36, -86], [42, -70], [30, -53]], '#fbf8f2', () => forma(g, [[0, -60], [40, -60], [36, -46], [0, -46]], '#e6e8ee'), 3.2);
      bl(g, [[37, -79], [58, -76], [66, -66], [62, -60, 1], [54, -66], [38, -65]], '#f5b83c', 2.8);
      ov(g, 57, -66, 3.4, 3, '#d6453f', 0);
      ov(g, 28, -75, 5.4, 5.4, '#ffd257', 2.4);
      oval(g, 29, -75, 2.6, 3, K);
      // de sobrancelha franzida: quer o seu lanche
      risco(g, [[20, -84], [34, -80]], 3);
    },
  }),
});

// ---- jacaré: comprido e baixo; parado na margem, só os olhos ficam de fora
const patinha = (n, x, y, cor, unha, fase) => ({
  n,
  papel: 'perna',
  fase,
  fn: (g) => {
    bl(g, [[x - 11, -26], [x + 9, -26], [x + 10, -8], [x + 20, y, 1], [x - 10, y, 1]], cor, 3);
    for (const d of [4, 11, 18]) pol(g, [[x + d - 3, y], [x + d + 3, y - 4], [x + d + 5, y + 1]], unha, 0);
  },
});
bicho('jacare', false, {
  e: 1,
  alto: 76,
  nada: 0.3,
  peso: 0.4,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-54, -26], fn: (g) => { for (const x of [-70, -86, -102]) pol(g, [[x - 7, -30 - (x + 102) * 0.18], [x, -46 - (x + 102) * 0.2], [x + 8, -32 - (x + 102) * 0.2]], '#4a7040', 2.4); bl(g, [[-46, -42], [-90, -32], [-136, -12, 1], [-92, -8], [-46, -10]], '#6a9a52', 3.4); } },
    patinha('p0', -40, 0, '#4a7040', PONTO, 1),
    patinha('p1', 24, 0, '#4a7040', PONTO, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const x of [-44, -26, -8, 10, 28]) pol(g, [[x - 9, -42], [x, -60], [x + 10, -42]], '#4a7040', 2.6);
        dentroDe(g, [[-60, -16], [-58, -40], [-20, -50], [24, -48], [48, -36], [46, -12], [0, -6]], '#6a9a52', () => forma(g, [[-80, -18], [0, -16], [60, -22], [60, 6], [-80, 6]], '#e8dfa4'), 3.6);
        for (const [x, y] of [[-38, -32], [-20, -36], [0, -34], [18, -37]]) ov(g, x, y, 6, 4.4, '#85b468', 0);
      },
    },
    patinha('p2', -28, 4, '#6a9a52', PONTO, 0),
    patinha('p3', 34, 4, '#6a9a52', PONTO, 1),
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [48, -22], abre: 0.3, fn: (g) => { bl(g, [[42, -28], [90, -22], [128, -20], [130, -12], [90, -8], [46, -10]], '#e8dfa4', 3); for (const x of [84, 100, 116]) pol(g, [[x - 5, -20], [x, -29], [x + 5, -20]], '#fffaf0', 1.6); } },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [42, -30],
      fn: (g) => {
        bl(g, [[36, -20], [36, -46], [58, -56], [78, -42], [114, -38], [134, -34], [132, -22], [90, -22]], '#6a9a52', 3.6);
        for (const x of [76, 92, 108, 122]) pol(g, [[x - 5, -23], [x, -14], [x + 5, -23]], '#fffaf0', 1.6);
        ov(g, 60, -53, 11, 10, '#6a9a52', 3.2);
        ov(g, 62, -54, 6.4, 6.4, '#ffd257', 2);
        oval(g, 63, -54, 2, 5.4, K);
        ov(g, 124, -36, 5, 3.6, '#4a7040', 0);
      },
    },
  ],
});
// Jacaré Zíper: a boca é um zíper aberto, aceso por dentro, e o fecho pende do focinho
const dentesZiper = (g, x0, y0, x1, y1, n, d) => {
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const [x, y] = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k];
    pol(g, [[x - 4, y - d * 2], [x + 4, y - d * 2], [x + 3.4, y + d * 9], [x - 3.4, y + d * 9]], BREU.dente, 2);
  }
};
bicho('jacare', true, {
  e: 1.1,
  alto: 104,
  nada: 0.3,
  peso: 0.5,
  contorno: 8,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-56, -28], fn: (g) => { for (const x of [-72, -92, -112]) pol(g, [[x - 10, -26], [x - 6, -62 - (x + 112) * 0.3], [x + 10, -30]], S, 0); bl(g, [[-46, -46], [-96, -34], [-150, -20, 1], [-96, -8], [-46, -10]], P, 0); pontos(g, [[-60, -28], [-120, -20]], 5, 12); } },
    patinha('p0', -42, 0, S, BREU.dente, 1),
    patinha('p1', 24, 0, S, BREU.dente, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const x of [-46, -24, -2, 20]) pol(g, [[x - 12, -44], [x - 6, -78], [x + 12, -46]], S, 0);
        dentroDe(g, [[-62, -16], [-62, -44], [-20, -56], [26, -54], [50, -40], [48, -10], [0, -4]], P, () => forma(g, [[-80, -22], [0, -18], [60, -26], [60, 6], [-80, 6]], S));
        rachadura(g, [[-48, -40], [-30, -30], [-14, -40], [4, -28], [22, -38]], 3.4);
      },
    },
    patinha('p2', -28, 4, P, BREU.dente, 0),
    patinha('p3', 36, 4, P, BREU.dente, 1),
    { n: 'fundo', papel: 'corpo', na: 'cabeca', fn: (g) => goela(g, [[48, -44], [138, -52], [138, -14], [52, -14]], 84, -32, 34, 9) },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [46, -22], abre: 0.42, resto: 0.25, fn: (g) => { bl(g, [[40, -30], [90, -24], [140, -24, 1], [134, -8], [90, -4], [46, -6]], S, 0); dentesZiper(g, 62, -26, 136, -24, 7, -1); } },
    {
      n: 'cabeca',
      papel: 'mandibula',
      pivo: [40, -36],
      abre: -0.3,
      resto: 0.2,
      fn: (g) => {
        bl(g, [[34, -26], [34, -54], [58, -68], [84, -54], [122, -52], [146, -46, 1], [140, -36], [90, -36], [58, -34]], P, 0);
        dentesZiper(g, 62, -37, 138, -38, 7, 1);
        olhoBrasa(g, 62, -57, 11, 8, -0.2);
        cordao(g, [[142, -42], [152, -30]], 3, BREU.osso, 2);
        bl(g, [[146, -32], [158, -32], [160, -12], [152, -6], [145, -12]], BREU.osso, 3);
        oval(g, 152, -15, 3, 4, '#14060c');
      },
    },
  ],
});

// ---- lontra: comprida, de cara redonda e bigode, com um peixinho no peito
const corpoLontra = [[-46, -14], [-44, -38], [-16, -48], [18, -46], [34, -30], [28, -10], [-10, -6]];
const pezinho = (n, x, cor, fase) => ({ n, papel: 'perna', fase, fn: (g) => bl(g, [[x - 8, -16], [x + 8, -16], [x + 14, 1, 1], [x - 9, 1, 1]], cor, 2.8) });
bicho('lontra', false, {
  e: 0.78,
  alto: 80,
  nada: 0.24,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-42, -22], fn: (g) => bl(g, [[-38, -34], [-68, -26], [-96, -10, 1], [-66, -8], [-38, -12]], '#6f4a38', 3.2) },
    pezinho('p0', -32, '#5a3a2c', 1),
    pezinho('p1', 14, '#5a3a2c', 0),
    { n: 'corpo', papel: 'corpo', fn: (g) => (dentroDe(g, corpoLontra, '#8a5f45', () => forma(g, [[-60, -16], [0, -18], [20, -34], [50, -40], [40, 4], [-60, 4]], '#e8d0aa'), 3.4), pesponto(g, [[-16, -44], [-20, -12]], PONTO, 8, 4)) },
    pezinho('p2', -22, '#6f4a38', 0),
    pezinho('p3', 24, '#6f4a38', 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [22, -40],
      fn: (g) => {
        for (const x of [16, 46]) ov(g, x, -74, 6, 6, '#6f4a38', 2.8);
        dentroDe(g, [[8, -44], [10, -68], [30, -80], [52, -72], [62, -54], [50, -38], [24, -34]], '#8a5f45', () => forma(g, [[26, -52], [48, -58], [72, -60], [60, -28], [18, -30]], '#e8d0aa'), 3.4);
        olhinho(g, 30, -61, 5.4);
        ov(g, 49, -62, 3.6, 4.6, K, 0);
        ov(g, 58, -54, 6, 4.6, '#3a2630', 1.8);
        for (const y of [-48, -43]) risco(g, [[46, y], [70, y + 4]], 1.6, '#fff3d6');
        risco(g, [[42, -43], [50, -41], [57, -45]], 2.2);
      },
    },
  ],
});
// Lontra Torcida: torcida como pano molhado, com a brasa saindo nas dobras
bicho('lontra', true, {
  e: 0.92,
  alto: 116,
  nada: 0.24,
  contorno: 7,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-46, -30], fn: (g) => bl(g, [[-40, -44], [-66, -50], [-84, -72], [-112, -80, 1], [-96, -58], [-104, -40, 1], [-74, -26], [-42, -18]], S, 0) },
    pezinho('p0', -34, S, 1),
    pezinho('p1', 14, S, 0),
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        // três gomos torcidos
        for (const [x, y, r] of [[-32, -30, 21], [-4, -36, 23], [24, -44, 22]]) ov(g, x, y, r, r * 0.95, x === -4 ? S : P, 0);
        for (const [x, y] of [[-18, -34], [10, -41]]) rachadura(g, [[x - 7, y + 22], [x + 1, y + 4], [x - 3, y - 6], [x + 7, y - 20]], 4);
        for (const [x, y] of [[-28, -4], [4, -6], [34, -16]]) bl(g, [[x - 4, y - 8], [x, y - 16, 1], [x + 4, y - 8], [x, y]], BREU.acido, 0);
      },
    },
    pezinho('p2', -22, P, 0),
    pezinho('p3', 26, P, 1),
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [26, -56],
      fn: (g) => {
        goela(g, [[26, -62], [84, -68], [78, -42], [38, -38]], 52, -53, 16, 9);
        for (const [x, d] of [[18, -10], [48, 6]]) pol(g, [[x - 8, -90], [x + d, -112], [x + 9, -92]], S, 0);
        bl(g, [[12, -60], [12, -86], [36, -100], [64, -94], [84, -76], [86, -64, 1], [54, -60], [30, -56]], P, 0);
        presas(g, 38, -60, 84, -65, 5, 11, 1);
        olhoBrasa(g, 44, -79, 10, 8.5, -0.25);
        olhoBrasa(g, 69, -79, 6, 6);
      },
    },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [26, -56], abre: 0.55, resto: 0.2, fn: (g) => { bl(g, [[22, -58], [48, -48], [82, -54, 1], [74, -36], [44, -30], [26, -40]], S, 0); presas(g, 46, -47, 80, -53, 4, 9, -1); } },
  ],
});

// ---- libélula: quatro asas de vidro e o rabo em contas
const libelula = {
  e: 0.62,
  alto: 60,
  anda: 'inseto',
  sombra: 0.4,
  pecas: [
    { n: 'asa0', papel: 'bate', fase: 1, pivo: [4, -28], fn: (g) => { for (const [a, b] of [[-8, -66], [18, -68]]) bl(g, [[2, -28], [a - 8, b + 10], [a, b, 1], [a + 9, b + 14], [8, -28]], '#bfe9f2', 2.4); } },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (let i = 6; i >= 0; i--) ov(g, -12 - i * 9, -26 + i * 1.6, 6.6 - i * 0.4, 5 - i * 0.3, i % 2 ? '#2f8fa8' : '#4fc3d0', 2.2);
        ov(g, 4, -27, 12, 9, '#2f8fa8', 2.8);
        ov(g, 20, -28, 9, 9, '#4fc3d0', 2.8);
        ov(g, 23, -32, 6.4, 6.4, '#e0503f', 2);
        oval(g, 25, -34, 1.8, 1.8, '#fff');
      },
    },
    { n: 'asa1', papel: 'bate', fase: 0, pivo: [4, -28], fn: (g) => { for (const [a, b] of [[-26, -60], [2, -74]]) bl(g, [[-2, -28], [a - 8, b + 12], [a, b, 1], [a + 10, b + 14], [6, -28]], '#e4f8fb', 2.4); } },
  ],
};
// inseto não vira: as duas folhas usam o mesmo desenho
for (const avesso of [false, true]) bicho('libelula', avesso, { ...libelula, pecas: libelula.pecas.map((p) => ({ ...p })) });

// ---- caranguejo: de frente, para o passo de lado se ver; uma pinça maior que a outra
const pernasCaranguejo = (cor, dx = 0) => [-1, 1].flatMap((s) => [0, 1, 2].map((i) => ({
  n: `p${s < 0 ? 'e' : 'd'}${i}`,
  papel: 'perna',
  fase: i + (s < 0 ? 1 : 0),
  fn: (g) => cordao(g, [[s * (24 + i * 3), -20 + i * 3], [s * (46 + dx + i * 4), -30 + i * 9], [s * (54 + dx - i * 5), 1]], 4.6, cor, 2.4),
})));
const pinca = (g, x, y, k, cor, s) => {
  bl(g, [[x - 13 * k * s, y + 4 * k], [x - 17 * k * s, y - 16 * k], [x - 5 * k * s, y - 32 * k, 1], [x - 4 * k * s, y - 13 * k], [x + 3 * k * s, y - 10 * k], [x + 13 * k * s, y - 27 * k, 1], [x + 15 * k * s, y - 7 * k], [x + 6 * k * s, y + 8 * k]], cor, 3.2);
};
bicho('caranguejo', false, {
  e: 0.8,
  alto: 66,
  passada: 7,
  pecas: [
    ...pernasCaranguejo('#c04a34'),
    { n: 'b0', papel: 'orelha', fase: 1, pivo: [-32, -28], fn: (g) => (cordao(g, [[-30, -26], [-48, -40]], 6, '#c04a34', 2.8), pinca(g, -54, -46, 0.85, '#d4705a', 1)) },
    { n: 'b1', papel: 'orelha', fase: 0, pivo: [32, -28], fn: (g) => (cordao(g, [[30, -26], [50, -42]], 7, '#c04a34', 2.8), pinca(g, 58, -50, 1.2, '#d4705a', -1)) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const x of [-11, 11]) (cordao(g, [[x, -42], [x, -56]], 3.4, '#c04a34', 2.4), ov(g, x, -60, 7.4, 7.4, '#fffaf0', 2.6), oval(g, x + 1, -59, 3.4, 4, K));
        dentroDe(g, [[-40, -26], [-30, -44], [0, -50], [30, -44], [40, -26], [24, -10], [-24, -10]], '#d4705a', () => forma(g, [[-50, -20], [0, -16], [50, -20], [40, 4], [-40, 4]], '#f7cfa4'), 3.4);
        for (const [x, y] of [[-20, -36], [0, -41], [20, -36]]) ov(g, x, y, 4, 3, '#f59a72', 0);
        risco(g, [[-9, -23], [0, -20], [9, -23]], 2.6);
      },
    },
  ],
});
// Caranguejo Tesoura: as pinças são tesouras de costura abertas
const tesoura = (g, x, y, k, s) => {
  for (const [a, b] of [[-20, -62], [22, -58]]) pol(g, [[x - 5 * k, y], [x + a * k * s, y + b * k], [x + (a > 0 ? 8 : 5) * k * s, y - 4 * k]], '#dfe8ff', 3);
  // o fio das lâminas, que aparece de noite
  for (const [a, b] of [[-19, -58], [21, -54]]) risco(g, [[x, y - 10 * k], [x + a * k * s, y + b * k]], 2.6, BREU.dente);
  ov(g, x, y - 5 * k, 5 * k, 5 * k, BRASA, 2.4);
  oval(g, x, y - 5 * k, 2.4 * k, 2.4 * k, QUENTE);
};
bicho('caranguejo', true, {
  e: 1.06,
  alto: 116,
  passada: 9,
  contorno: 7,
  pecas: [
    ...pernasCaranguejo(S, 12),
    { n: 'b0', papel: 'orelha', fase: 1, pivo: [-36, -34], fn: (g) => (cordao(g, [[-32, -30], [-60, -44]], 7, S, 0), tesoura(g, -64, -48, 0.95, 1)) },
    { n: 'b1', papel: 'orelha', fase: 0, pivo: [36, -34], fn: (g) => (cordao(g, [[32, -30], [62, -48]], 8, S, 0), tesoura(g, 66, -52, 1.2, -1)) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        for (const x of [-34, -14, 14, 34]) pol(g, [[x - 9, -46], [x * 1.25, -76 + Math.abs(x) * 0.4], [x + 9, -46]], S, 0);
        dentroDe(g, [[-50, -28], [-38, -52], [0, -60], [38, -52], [50, -28], [28, -8], [-28, -8]], P, () => forma(g, [[-60, -26], [0, -20], [60, -26], [50, 6], [-50, 6]], S));
        for (const s of [-1, 1]) olhoBrasa(g, s * 17, -42, 10, 7, s * 0.3);
        goela(g, [[-26, -28], [0, -24], [26, -28], [18, -10], [-18, -10]], 0, -18, 15, 6);
        presas(g, -24, -27, 24, -27, 6, 9, 1);
        rachadura(g, [[-4, -58], [3, -50], [-3, -42]], 2.6);
      },
    },
  ],
});

// ---- foca: um rolo macio, de olho grande
bicho('foca', false, {
  e: 0.9,
  alto: 92,
  nada: 0.36,
  passada: 3,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-56, -14], fn: (g) => (bl(g, [[-50, -22], [-80, -30, 1], [-74, -14], [-86, 0, 1], [-50, -4]], '#76849a', 3.2)) },
    { n: 'n0', papel: 'perna', fase: 1, fn: (g) => bl(g, [[10, -22], [26, -20], [42, 0, 1], [16, 2]], '#76849a', 3) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-62, -10], [-46, -32], [-8, -46], [20, -66], [44, -58], [46, -24], [24, -2], [-30, 0]], '#9aa8bc', () => forma(g, [[-70, -8], [0, -14], [30, -40], [60, -50], [50, 10], [-70, 10]], '#e2e6ea'), 3.6);
        for (const [x, y, r] of [[-34, -26, 5], [-18, -34, 4], [-6, -26, 5], [6, -46, 4]]) ov(g, x, y, r, r * 0.75, '#76849a', 0);
      },
    },
    { n: 'n1', papel: 'perna', fase: 0, fn: (g) => bl(g, [[0, -22], [18, -22], [24, 0], [8, 4, 1], [-10, 2]], '#8694aa', 3) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [30, -58],
      fn: (g) => {
        dentroDe(g, [[8, -62], [12, -88], [36, -100], [60, -90], [70, -72], [56, -56], [28, -50]], '#9aa8bc', () => forma(g, [[40, -72], [80, -80], [70, -44], [30, -48]], '#e2e6ea'), 3.6);
        for (const [x, r] of [[34, 8], [57, 6.6]]) (ov(g, x, -80, r, r * 1.1, '#2a2436', 2), oval(g, x + 2, -83, r * 0.32, r * 0.36, '#fff'));
        ov(g, 64, -72, 5.6, 4.4, '#3a2630', 1.6);
        risco(g, [[48, -61], [56, -59], [63, -64]], 2.4);
        for (const y of [-67, -62]) risco(g, [[48, y], [78, y + 5]], 1.5, '#fffaf0');
      },
    },
  ],
});
// Foca Afogada: inchada, com o papo de água suja que ela cospe
bicho('foca', true, {
  e: 1.02,
  alto: 128,
  nada: 0.36,
  passada: 4,
  contorno: 8,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-60, -16], fn: (g) => pol(g, [[-50, -30], [-94, -48], [-78, -24], [-104, -14], [-80, -8], [-92, 6], [-50, -2]], S, 0) },
    { n: 'n0', papel: 'perna', fase: 1, fn: (g) => pol(g, [[8, -26], [30, -24], [58, 0], [44, -2], [40, 5], [30, 0], [16, 4]], S, 0) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-68, -8], [-54, -40], [-12, -60], [20, -84], [48, -72], [52, -26], [26, 0], [-30, 2]], P, () => forma(g, [[-80, -14], [0, -14], [60, -30], [60, 10], [-80, 10]], S));
        rachadura(g, [[-52, -30], [-36, -36], [-30, -22], [-12, -30]], 3.2);
        pontos(g, [[-20, -52], [6, -70]], 5, 11);
      },
    },
    { n: 'papo', papel: 'infla', na: 'cabeca', pivo: [44, -62], fn: (g) => (ov(g, 48, -48, 23, 21, S, 0), oval(g, 50, -46, 15, 13, BREU.acido), oval(g, 45, -51, 5, 4, '#eaffb0')) },
    { n: 'n1', papel: 'perna', fase: 0, fn: (g) => pol(g, [[-6, -26], [18, -26], [26, 0], [14, -1], [8, 6], [0, 0], [-14, 4]], P, 0) },
    {
      n: 'cabeca',
      papel: 'cabeca',
      pivo: [30, -74],
      fn: (g) => {
        goela(g, [[26, -84], [92, -90], [84, -66], [40, -62]], 58, -76, 18, 8);
        bl(g, [[4, -80], [8, -110], [36, -126], [68, -116], [90, -98], [94, -86, 1], [58, -82], [28, -78]], P, 0);
        presas(g, 36, -81, 92, -87, 4, 17, 1);
        olhoBrasa(g, 40, -103, 13, 11);
        olhoBrasa(g, 70, -102, 8, 8);
        // as lágrimas acesas
        for (const [x, y] of [[38, -90], [70, -91]]) risco(g, [[x, y], [x + 1, y + 13]], 3, BRASA);
      },
    },
    { n: 'queixo', papel: 'mandibula', na: 'cabeca', pivo: [28, -78], abre: 0.45, resto: 0.25, fn: (g) => { bl(g, [[24, -80], [54, -70], [88, -76, 1], [80, -60], [48, -56], [28, -64]], S, 0); presas(g, 52, -69, 84, -75, 3, 9, -1); } },
  ],
});

// ---- o peixinho do cardume
bicho('lambari', false, {
  e: 0.52,
  alto: 40,
  anda: 'nado',
  afunda: 0.12,
  pecas: [
    { n: 'rabo', papel: 'rabo', pivo: [-30, -26], fn: (g) => bl(g, [[-28, -28], [-54, -46, 1], [-48, -26], [-54, -8, 1], [-28, -22]], '#7fb6d6', 3) },
    {
      n: 'corpo',
      papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-36, -26], [-10, -42], [22, -40], [42, -26], [20, -12], [-10, -10]], '#a9d8ec', () => {
          forma(g, [[-50, -22], [0, -20], [50, -24], [40, 0], [-40, 0]], '#f4fbff');
          forma(g, [[-50, -30], [40, -30], [40, -25], [-50, -25]], '#f0a04a');
        }, 3.2);
        ov(g, 24, -30, 5, 5, K, 0);
        oval(g, 25, -32, 1.6, 1.6, '#fff');
      },
    },
  ],
});
