// Os monstrões da noite: o goblin gigante, o duende comprido, o ogro, o cogumelo podre e a mariposa. A roupa e a cor lembram o
// monstrinho do dia de onde cada um saiu; o pano rasgou, os olhos acenderam e o tamanho não cabe mais nele.
import { pesponto, dentroDe } from '../traco.js';
import { bicho } from './registro.js';
import { emPe } from './povo.js';
import { AV, olhos, boca, espinhos, rasgo, bl, pol, ov, cordao, xis, risco, oval, forma, K } from './comum.js';
import { BRASA, BREU, olhoBrasa, rachadura, presas } from './comum.js';

const garras = (g, x, y, k = 1) => {
  for (const [dx, dy] of [[-7, 12], [2, 15], [11, 11]]) pol(g, [[x + (dx - 4) * k, y + 3 * k], [x + (dx + 1) * k, y + dy * k], [x + (dx + 4) * k, y + 2 * k]], AV.dente, 2);
};

// ---- goblin gigante: ombros enormes, o colete estourado nas costuras e uma tora cheia de pregos
emPe('goblin', {
  avesso: true, e: 1.12, alto: 168, quadril: -42, ombro: -98, abre: 25, perna: 18, pe: '#2f2030', pele: '#5f7d3a', sombra: '#3a5230', grosso: 18, pescoco: [12, -112], mao: [52, 34],
  tronco: (g) => {
    dentroDe(g, [[-26, -34], [-34, -62], [-52, -100], [-26, -126], [22, -126], [50, -104], [38, -64], [30, -34], [0, -26]], '#5f7d3a', () => {
      forma(g, [[6, -110], [46, -104], [40, -50], [16, -36], [0, -60]], '#7f9c4c');
      forma(g, [[-70, -80], [-40, -84], [-22, -30], [-60, -20]], '#3a5230');
    }, 4);
    bl(g, [[-46, -112, 1], [-26, -126], [-12, -126, 1], [-20, -90], [-8, -60, 1], [-18, -40], [-28, -38, 1], [-34, -64]], '#5b3a2c', 3.2);
    bl(g, [[24, -126, 1], [46, -110], [40, -70], [30, -38, 1], [22, -44], [28, -70, 1], [18, -92]], '#5b3a2c', 3.2);
    pesponto(g, [[-15, -118], [-20, -92], [-12, -62]], AV.linha, 11, 5);
    risco(g, [[2, -98], [18, -94], [32, -98]], 3.4, '#3a5230');
    rasgo(g, 8, -68, 1.1);
    bl(g, [[-30, -44, 1], [0, -36], [34, -44, 1], [28, -24], [16, -12, 1], [6, -24], [-8, -10, 1], [-18, -24], [-28, -18, 1]], '#43232c', 3);
    espinhos(g, [[-44, -112, -0.8], [-30, -124, -0.5], [44, -114, 0.6]], 26);
  },
  cabeca: (g) => {
    bl(g, [[-6, -132], [-30, -160], [-62, -168, 1], [-44, -138], [-52, -130, 1], [-14, -116]], '#5f7d3a', 3.4);
    forma(g, [[-14, -132], [-30, -150], [-46, -156, 1], [-34, -136], [-16, -124]], '#7a2f45');
    dentroDe(g, [[-14, -124], [-8, -152], [20, -164], [48, -150], [58, -126], [46, -102], [8, -98]], '#6f8f42', () =>
      forma(g, [[-30, -118], [20, -112], [70, -122], [60, -90], [-20, -90]], '#4b6634'), 4);
    boca(g, 32, -112, 52, 24);
    olhos(g, 18, -136, 10, 25);
    for (const [x, d] of [[2, -14], [14, -2], [26, 10]]) risco(g, [[x, -158], [x + d * 0.6, -170], [x + d, -182]], 6);
  },
  arma: (g, x, y) => {
    bl(g, [[x - 9, y + 26, 1], [x - 6, y - 16], [x - 14, y - 70], [x + 4, y - 88], [x + 26, y - 74], [x + 20, y - 24], [x + 10, y + 26, 1]], '#5b3a2c', 4);
    risco(g, [[x + 2, y - 66], [x + 6, y - 20]], 3, '#3a2320');
    for (const [dx, dy, s] of [[-13, -66, -1], [-10, -42, -1], [25, -68, 1], [23, -44, 1]]) pol(g, [[x + dx, y + dy - 6], [x + dx + s * 17, y + dy - 3], [x + dx, y + dy + 6]], '#c9c4d6', 2.4);
    pol(g, [[x, y - 84], [x + 7, y - 104], [x + 14, y - 84]], '#c9c4d6', 2.4);
  },
});

// ---- duende comprido: pernas de pau, braços que quase arrastam no chão e o gorro do tamanho dele
emPe('duende', {
  avesso: true, e: 1.05, alto: 178, quadril: -62, ombro: -102, abre: 13, perna: 9, pe: '#20283f', pele: '#8d6a72', sombra: '#5d4350', grosso: 9, pescoco: [4, -110], mao: [44, 62],
  tronco: (g) => {
    dentroDe(g, [[-15, -54, 1], [-20, -84], [-16, -112], [12, -114], [20, -92], [14, -54, 1]], '#7a2838', () => {
      forma(g, [[-40, -76], [-4, -80], [-6, -40], [-40, -40]], '#4f1c30');
    }, 3.4);
    bl(g, [[-17, -62, 1], [16, -62, 1], [20, -34, 1], [10, -48], [2, -28, 1], [-6, -48], [-18, -32, 1]], '#4f1c30', 3);
    for (const y of [-98, -88, -78]) risco(g, [[-4, y], [6, y + 3], [15, y - 1]], 3, AV.dente);
    pesponto(g, [[-10, -106], [-12, -62]], AV.linha, 10, 4.5);
  },
  cabeca: (g) => {
    bl(g, [[-14, -124], [-6, -146], [22, -146], [34, -126], [26, -98], [12, -84, 1], [-4, -102]], '#a57f84', 3.6);
    bl(g, [[28, -128], [58, -122], [66, -112, 1], [46, -110], [28, -116]], '#8d6a72', 3);
    boca(g, 18, -104, 34, 20);
    olhos(g, 6, -128, 8, 20);
    bl(g, [[2, -98, 1], [10, -90], [20, -94, 1], [16, -74], [12, -52, 1], [4, -74]], '#c9c4d6', 2.6);
    bl(g, [[-22, -132, 1], [-22, -156], [-50, -166], [-84, -140], [-92, -104, 1], [-66, -132], [-48, -140], [-34, -182], [8, -176], [36, -138, 1], [4, -148]], '#234a3a', 3.6);
    risco(g, [[-20, -134], [4, -149], [35, -140]], 7, '#16302a');
    xis(g, -10, -162, 6, AV.linha, 3);
    ov(g, -92, -102, 7, 7, AV.espinho, 2.6);
  },
  arma: (g, x, y) => {
    g.rotate(-0.75);
    garras(g, 2, 2, 1.7);
  },
});

// ---- Ogro do Avesso: uma montanha corcunda de cabeça miúda entre os ombros; a costura da barriga estourou e virou outra boca,
// com uma fornalha acesa lá dentro
const { pano: P, sombra: S } = BREU;
emPe('ogro', {
  avesso: true, e: 1.46, alto: 205, contorno: 9, peso: 1, passada: 8, quadril: -38, ombro: -108, abre: 34, perna: 25, pe: S, pele: P, sombra: S, grosso: 25, pescoco: [22, -120], mao: [70, 54],
  tronco: (g) => {
    for (const l of [[[-62, -110], [-96, -128], [-58, -134]], [[-52, -140], [-70, -178], [-28, -156]], [[-20, -158], [-14, -196], [10, -152]]]) pol(g, l, S, 0);
    dentroDe(g, [[-48, -26], [-70, -70], [-66, -124], [-30, -160], [18, -152], [58, -114], [64, -60], [46, -26], [-4, -18]], P, () =>
      forma(g, [[-100, -100], [-56, -116], [-36, -26], [-90, -10]], S));
    bl(g, [[-28, -100], [20, -108], [56, -94], [52, -50], [16, -36], [-24, -52]], BREU.goela, 3.4);
    rachadura(g, [[-56, -128], [-40, -112], [-50, -96], [-36, -84]], 3);
    for (const [x, y, a] of [[-34, -78, 0.5], [-30, -60, 0.2], [60, -78, -0.4], [58, -62, -0.1]]) risco(g, [[x - 9 * Math.cos(a), y - 9 * Math.sin(a)], [x + 9 * Math.cos(a), y + 9 * Math.sin(a)]], 3.4, BRASA);
    bl(g, [[-50, -42, 1], [0, -32], [56, -44, 1], [48, -18], [34, -6, 1], [20, -20], [4, -2, 1], [-12, -18], [-30, -4, 1], [-44, -22]], '#2a1420', 3.4);
  },
  noCorpo: [
    { n: 'fornalha', papel: 'infla', solta: true, pivo: [14, -72], fn: (g) => oval(g, 14, -72, 26, 20, BRASA) },
    {
      n: 'dentes',
      papel: 'corpo',
      solta: true,
      fn: (g) => {
        presas(g, -22, -99, 54, -96, 6, 15, 1);
        presas(g, -18, -52, 50, -50, 5, 13, -1);
      },
    },
  ],
  cabeca: (g) => {
    pol(g, [[6, -150], [-12, -166], [-2, -174], [16, -160]], BREU.osso, 3);
    pol(g, [[50, -156], [66, -178], [60, -202], [84, -172], [68, -146]], BREU.osso, 3);
    bl(g, [[-2, -124], [2, -152], [28, -164], [58, -152], [68, -126], [50, -106], [12, -104]], BREU.claro, 0);
    olhoBrasa(g, 24, -138, 9.5, 6, 0.35);
    olhoBrasa(g, 50, -138, 7, 5, -0.35);
    forma(g, [[14, -120], [36, -114], [58, -122], [52, -110], [22, -108]], BREU.goela);
    presas(g, 18, -119, 56, -121, 4, 7, 1);
    rachadura(g, [[38, -162], [34, -150]], 2.4);
  },
  arma: (g, x, y) => {
    bl(g, [[x - 11, y + 28, 1], [x - 10, y - 20], [x - 20, y - 76], [x + 4, y - 96], [x + 34, y - 80], [x + 28, y - 30], [x + 12, y + 28, 1]], '#2a1c26', 0);
    for (const [dx, dy, s] of [[-19, -74, -1], [-14, -48, -1], [33, -72, 1], [30, -46, 1]]) pol(g, [[x + dx, y + dy - 8], [x + dx + s * 20, y + dy - 8], [x + dx, y + dy + 7]], BREU.osso, 2.4);
    olhoBrasa(g, x + 7, y - 64, 10, 7);
    rachadura(g, [[x + 2, y - 40], [x + 8, y - 24], [x + 3, y - 8]], 2.6);
  },
});

// ---- cogumelo podre: o chapéu rachado pinga, a boca toma o pé inteiro
bicho('cogumelinho', true, {
  e: 1.4,
  alto: 128,
  anda: 'pulo',
  pecas: [
    ...[-22, -4, 16].map((x, k) => ({ n: `p${k}`, papel: 'perna', fase: k, pivo: [x, -14], fn: (g) => bl(g, [[x - 8, -18, 1], [x - 9, -4], [x - 4, 1, 1], [x + 15, 1, 1], [x + 9, -9], [x + 9, -18, 1]], '#7d6a72', 2.8) })),
    {
      n: 'pe', papel: 'corpo',
      fn: (g) => {
        dentroDe(g, [[-34, -10], [-30, -60], [30, -60], [38, -10], [0, -4]], '#b9a4a0', () => forma(g, [[-50, -70], [-14, -64], [-18, 6], [-50, 6]], '#806a78'), 3.8);
        boca(g, 8, -26, 52, 30);
        olhos(g, -4, -50, 8, 24);
      },
    },
    {
      n: 'chapeu', papel: 'cabeca', pivo: [0, -58],
      fn: (g) => {
        dentroDe(g, [[-66, -50, 1], [-58, -88], [-20, -120], [30, -116], [62, -84], [70, -50, 1], [44, -56], [26, -46, 1], [2, -58], [-22, -44, 1], [-42, -56]], '#7a2f5c', () =>
          forma(g, [[-80, -74], [-10, -64], [80, -72], [80, -30], [-80, -30]], '#4d1f48'), 4);
        for (const [x, y, r] of [[-36, -84, 11], [8, -98, 13], [44, -78, 10]]) {
          ov(g, x, y, r, r * 0.8, '#c8e06a', 2.6);
          oval(g, x, y, r * 0.45, r * 0.4, '#6d8a2c');
        }
        rasgo(g, -10, -74, 1);
        risco(g, [[22, -114], [26, -98], [20, -88], [28, -74]], 5);
        for (const [x, h] of [[-54, 14], [58, 16]]) bl(g, [[x - 5, -54], [x + 5, -54], [x + 4, -54 + h], [x - 3, -54 + h]], '#c8e06a', 2.2);
      },
    },
  ],
});

// ---- a mariposa: as duas fadinhas viram a mesma. Asas rasgadas com um olho em cada, corpo de lã
const asaGrande = (n, fase) => ({
  n, papel: 'bate', fase, pivo: [-4, -58],
  fn: (g) => {
    if (fase) g.translate(16, -5);
    const c = fase ? ['#4c3a74', '#38295c'] : ['#7a5ab0', '#59408c'];
    bl(g, [[-4, -60], [-20, -108], [-62, -134, 1], [-64, -112], [-94, -106, 1], [-82, -86], [-92, -68, 1], [-50, -56]], c[0], 3.4);
    bl(g, [[-6, -56], [-46, -54], [-74, -34, 1], [-56, -26], [-60, -4, 1], [-34, -14], [-14, -36]], c[1], 3.2);
    ov(g, -56, -90, 15, 14, AV.olho, 3);
    oval(g, -55, -90, 4.5, 10, K);
    risco(g, [[-8, -62], [-38, -76]], 3, AV.linha);
    risco(g, [[-10, -52], [-46, -36]], 3, AV.linha);
  },
});
for (const tipo of ['fada', 'fadaTorta']) bicho(tipo, true, {
  e: 1.12,
  alto: 150,
  anda: 'voo',
  sombra: 0.6,
  pecas: [
    asaGrande('a0', 1),
    {
      n: 'corpo', papel: 'corpo',
      fn: (g) => {
        for (const [x, d] of [[-2, -10], [8, 0], [16, 10]]) risco(g, [[x, -40], [x + d, -22], [x + d + 7, -8]], 5);
        dentroDe(g, [[-12, -72], [14, -74], [24, -54], [14, -34], [-6, -14, 1], [-20, -40]], '#cdb9dc', () => {
          for (const y of [-50, -36, -24]) forma(g, [[-40, y], [40, y - 4], [40, y + 4], [-40, y + 7]], '#7d5a9c');
        }, 3.6);
      },
    },
    {
      n: 'cabeca', papel: 'cabeca', pivo: [6, -70],
      fn: (g) => {
        for (const [a, b] of [[[6, -98], [2, -126]], [[24, -98], [40, -122]]]) {
          risco(g, [a, [(a[0] + b[0]) / 2 - 4, (a[1] + b[1]) / 2], b], 5);
          ov(g, b[0], b[1], 5, 5, AV.espinho, 2.4);
        }
        bl(g, [[-10, -80], [-6, -100], [16, -106], [36, -94], [38, -78], [20, -64], [-2, -66]], '#e4d6ee', 3.6);
        boca(g, 20, -73, 30, 16);
        olhos(g, 10, -88, 9, 20);
      },
    },
    asaGrande('a1', 0),
  ],
});
